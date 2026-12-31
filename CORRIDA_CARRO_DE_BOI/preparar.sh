#!/bin/bash
# Extrai os trechos usados (30 q/s, 1080x1920) já com a cor do filme: azul puxado pro ciano-esverdeado, areia pro laranja.
# uso: preparar.sh pasta_dos_originais
SRC=$1
COR="huesaturation=hue=-16:saturation=0.10:colors=b+c:strength=1.2,colorbalance=rs=-0.04:bs=0.03:rh=0.05:bh=-0.05,eq=contrast=1.06:saturation=1.10"
t(){ mkdir -p clips/$1; rm -f clips/$1/*.jpg; ffmpeg -v error -y -ss $3 -i $SRC/$2.mov -t $4 -vf "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.7,$COR" -q:v 3 clips/$1/%03d.jpg; }
t largada c 0.8 3.3 & t selfie a 0 2.13 & t faixa1 b 12.0 2.7 & t faixa2 e 7.6 2.7 & wait
t faixa3 b 21.0 2.7 & t chegada b 50.4 3.4 & t praia d 1.2 2.6 & wait
for p in p1 p1b p2 p3 p4; do ffmpeg -v error -y -i $SRC/$p.jpg -vf "$COR" -q:v 2 fotos/$p.jpg; done
for d in clips/*; do echo $d $(ls $d | wc -l); done
