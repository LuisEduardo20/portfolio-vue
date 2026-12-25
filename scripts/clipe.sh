#!/bin/bash
# Converte os vídeos do Google Flow no clipe de uma cena, já emendado, leve e com o som original.
#
#   scripts/clipe.sh moto moto-1.mp4@0-3.29
#   scripts/clipe.sh moto moto-1.mp4 1B.mp4
#   scripts/clipe.sh cafe 2A.mp4 2B.mp4 2C.mp4
#
# "@início-fim" (em segundos) usa só um trecho do vídeo. Saem dois arquivos em public/clipes:
#   <nome>-g.mp4 (computador) e <nome>-p.mp4 (celular).
# Um quadro-chave a cada 6 deixa o vídeo acompanhar o scroll sem engasgar.
# Depois, ajuste a cena correspondente em src/content/clipes.js com a duração impressa no fim.
set -euo pipefail
nome=$1
shift
saida="$(cd "$(dirname "$0")/.." && pwd)/public/clipes"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$saida"

entradas=() filtro='' juncao='' i=0
for parte in "$@"; do
  arquivo=${parte%@*}
  corte=''
  if [[ $parte == *@* ]]; then
    trecho=${parte##*@}
    corte="=start=${trecho%-*}:end=${trecho#*-}"
  fi
  # vídeo sem áudio ganha silêncio, para a emenda não perder o sincronismo
  if [[ -z $(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$arquivo") ]]; then
    ffmpeg -v error -y -i "$arquivo" -f lavfi -i anullsrc=r=48000:cl=stereo -c:v copy -c:a aac -shortest "$tmp/$i.mp4"
    arquivo="$tmp/$i.mp4"
  fi
  entradas+=(-i "$arquivo")
  filtro+="[$i:v]trim${corte},setpts=PTS-STARTPTS,fps=24,scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720,setsar=1[v$i];"
  filtro+="[$i:a]atrim${corte},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[a$i];"
  juncao+="[v$i][a$i]"
  i=$((i + 1))
done

ffmpeg -v error -y "${entradas[@]}" -filter_complex \
  "${filtro}${juncao}concat=n=$i:v=1:a=1[v][a];[a]loudnorm=I=-22:TP=-3:LRA=11,aresample=48000[som]" \
  -map '[v]' -map '[som]' -c:v libx264 -preset fast -crf 14 -c:a pcm_s16le "$tmp/base.mov"

codificar() { # sufixo, largura, qualidade
  ffmpeg -v error -y -i "$tmp/base.mov" -vf "scale=$2:-2:flags=lanczos" \
    -c:v libx264 -preset slow -crf "$3" -g 6 -keyint_min 6 -sc_threshold 0 -bf 0 -pix_fmt yuv420p \
    -c:a aac -b:a 80k -movflags +faststart "$saida/$nome-$1.mp4"
}
codificar g 1280 25
codificar p 720 27

ls -lh "$saida/$nome"-?.mp4 | awk '{print $5, $9}'
echo "duracao: $(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$saida/$nome-g.mp4")"
