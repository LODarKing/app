#!/bin/bash
# Conferência técnica de um MP4 entregue: formato, contagem de quadros, trechos congelados/pretos e loudness.
# Uso: bash ferramentas/verificar.sh entregas/trailer_arena_dbv_prelancamento.mp4
f="$1"
echo "== $f"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,pix_fmt,color_range,color_space,r_frame_rate,sample_rate,channels,bit_rate:format=duration,size -of default=nw=1 "$f"
echo "-- quadros (contagem)"
ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$f"
echo "-- congelados (>=1.2 s) / pretos"
ffmpeg -hide_banner -nostats -i "$f" -vf "freezedetect=n=0.002:d=1.2,blackdetect=d=0.1:pix_th=0.06" -an -f null - 2>&1 | grep -E "freeze|black_" || echo "nenhum"
echo "-- loudness"
ffmpeg -hide_banner -nostats -i "$f" -vn -af ebur128=peak=true -f null - 2>&1 | grep -A20 "Summary" | grep -E "I:|LRA:|Peak:"
