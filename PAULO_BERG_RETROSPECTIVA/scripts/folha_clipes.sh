#!/bin/bash
# folha de conferencia: 5 quadros de cada clipe preparado.  uso: folha_clipes.sh saida.jpg id...
o=$1; shift; T=$(mktemp -d); k=0; in=""
for id in "$@"; do d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 public/clipes/$id.mp4)
 ffmpeg -v error -y -i public/clipes/$id.mp4 -vf "fps=5/$d,scale=216:384,drawtext=text=$id:fontsize=16:fontcolor=yellow:x=4:y=4,tile=5x1" -frames:v 1 $T/$k.png; in="$in -i $T/$k.png"; k=$((k+1)); done
n=$(((k+1)/2)); f=""; for ((i=0;i<k;i++)); do f="$f[$i:v]"; done; l=""; for ((i=0;i<k;i++)); do l="$l$((i%2*1090))_$((i/2*388))|"; done
[ $k = 1 ] && cp $T/0.png $o || ffmpeg -v error -y $in -filter_complex "${f}xstack=inputs=$k:layout=${l%|}:fill=black" -q:v 3 $o; rm -r $T
