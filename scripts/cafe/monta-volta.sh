# junta os quadros da volta: monta-volta.sh <pasta com volta-pc-pt, volta-pc-en, volta-cel-pt e volta-cel-en>
D=$(cd "$(dirname "$0")/../../public/clipes" && pwd)
for q in pc cel; do for l in pt en; do
  t=1440:1080; [ $q = cel ] && t=720:1280
  ffmpeg -v error -y -framerate 30 -i "$1/volta-$q-$l/%04d.jpg" -vf scale=$t -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -profile:v high -movflags +faststart -an "$D/volta-$q-$l.mp4" &
done; done; wait
