# monta-video.sh <formato> <pasta> <fps> <largura:altura>
q=$1; P=$2; F=$3; D=/home/user/fluxo/public/clipes
n1=$(python3 -c "print(round(21.9*$F))"); n0=$(python3 -c "print(round(22*$F))")
X="-c:v libx264 -preset slow -crf ${5:-24} -pix_fmt yuv420p -profile:v high -movflags +faststart -an"
ffmpeg -v error -y -framerate $F -i $P/%04d.jpg -frames:v $n1 -vf scale=$4 $X $D/cafe-$q.mp4
ffmpeg -v error -y -framerate $F -start_number $n0 -i $P/%04d.jpg -vf scale=$4 $X $D/troca-$q.mp4
last=$(ls $P | tail -1)
python3 - $P $q $n0 $last $D $4 <<'Y'
import sys
from PIL import Image
P,q,n0,last,D,t=sys.argv[1:];sz=tuple(map(int,t.split(':')))
for a,b in [('0000.jpg',f'cafe-{q}-inicio'),(f'{int(n0):04d}.jpg',f'cafe-{q}-fim'),(last,f'troca-{q}-fim')]:
  Image.open(f'{P}/{a}').convert('RGB').resize(sz,Image.LANCZOS).save(f'{D}/{b}.webp',quality=86,method=6)
Y
