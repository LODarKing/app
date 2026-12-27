#!/bin/bash
# bash preparar.sh PASTA_UPLOADS : quadros e fotos com a cor do filme (sombras puxadas pro ciano, luzes pro laranja)
U=$1; G="colorbalance=rs=-.07:gs=.015:bs=.035:rm=.015:bm=-.015:rh=.045:gh=.01:bh=-.05,eq=contrast=1.05:saturation=1.07"
rm -rf assets/v; mkdir -p assets/v
q(){ mkdir -p assets/v/$1; ffmpeg -v error -y -ss $3 -t $4 -i $(ls $U/$2) -vf "fps=30,scale=1188:2112:flags=lanczos,unsharp=5:5:.6,$5$G" -q:v 3 assets/v/$1/%03d.jpg; }
q rua "95bf*.mov" 0 2.1 & q estrada "1a77*.mov" 2.1 1.3 & q selfie "d14a*.mp4" 2.0 1.2 & wait
q tropa "4766*.mov" 2.0 1.2 & q maos "b8f2*.mov" 1.35 2.2 hflip, & q sela "4766*.mov" 6.45 1.1 & wait
f(){ ffmpeg -v error -y -i $(ls $U/$2) -vf "$3$G" -q:v 2 assets/v/$1.jpg; }
f amigo "00cb*.jpg"; f cavalo "230f*.jpg"; f turma "5179*.jpg"; f prosa "5cb3*.jpg" hflip,; f outro "a06a*.jpg" hflip,
