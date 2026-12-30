#!/bin/bash
# Verifica o vídeo pronto: formato, duração, quadros, preto, imagem parada, volume e pico.
F=${1:-CECS_Orientacao_Cadernos_2027.mp4}
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,nb_read_packets,duration,sample_rate,channels -show_entries format=duration,size -of compact "$F"
ffmpeg -hide_banner -nostats -i "$F" -vf "blackdetect=d=0.03:pix_th=0.05,freezedetect=n=0.0002:d=0.8" -an -f null - 2>&1 | grep -E "black_start|freeze_|rror" &
ffmpeg -hide_banner -nostats -i "$F" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):" &
wait
