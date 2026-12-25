#!/bin/bash
# Tira só o som de um trecho de vídeo, para tocar por cima de uma cena desenhada.
#   scripts/som.sh cafe-agua 2A.mp4 1.15 5
# argumentos: nome, vídeo, início e fim em segundos. Sai em public/clipes/<nome>.mp3
set -euo pipefail
saida="$(cd "$(dirname "$0")/.." && pwd)/public/clipes/$1.mp3"
dur=$(awk "BEGIN{print $4-$3}")
fim=$(awk "BEGIN{print $dur-0.4}")
ffmpeg -v error -y -ss "$3" -t "$dur" -i "$2" -vn \
  -af "loudnorm=I=-22:TP=-3,afade=t=in:d=0.15,afade=t=out:st=$fim:d=0.4,aresample=48000" -c:a libmp3lame -b:a 96k "$saida"
ls -lh "$saida" | awk '{print $5, $9}'
echo "duracao: $dur"
