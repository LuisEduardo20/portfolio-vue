# monta todos os vídeos da cena a partir dos quadros em alta: monta-tudo.sh <pasta com pc, cel e volta-*>
# cada um sai em dois tamanhos: o normal e o "-hd", para telas de alta densidade
P=$1; D=$(cd "$(dirname "$0")/../../public/clipes" && pwd)
v() { # pasta, nome, primeiro quadro, quantidade, tamanho, qualidade
  ffmpeg -v error -y -framerate 30 -start_number "$3" -i "$P/$1/%04d.jpg" -frames:v "$4" -vf "scale=$5:flags=lanczos" -c:v libx264 -preset slow -crf "$6" -pix_fmt yuv420p -profile:v high -movflags +faststart -an "$D/$2.mp4"
}
for q in pc cel; do
  g=2560:1920; n=1440:1080; [ $q = cel ] && g=1080:1920 && n=720:1280
  v $q cafe-$q-hd 0 657 $g 25; v $q cafe-$q 0 657 $n 25
  v $q troca-$q-hd 660 225 $g 25; v $q troca-$q 660 225 $n 25
  for l in pt en; do v volta-$q-$l volta-$q-$l-hd 0 126 $g 25; v volta-$q-$l volta-$q-$l 0 126 $n 25; done
done
python3 - "$P" "$D" <<'Y'
import sys
from PIL import Image
P,D=sys.argv[1:]
for q in ('pc','cel'):
  for a,b in (('0000',f'cafe-{q}-inicio'),('0660',f'cafe-{q}-fim'),('0884',f'troca-{q}-fim')):
    Image.open(f'{P}/{q}/{a}.jpg').convert('RGB').save(f'{D}/{b}.webp',quality=84,method=6)
Y
