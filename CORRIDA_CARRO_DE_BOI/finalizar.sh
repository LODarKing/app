#!/bin/bash
O=XVI_CORRIDA_CARRO_DE_BOI_STORY_V2_SIMPLES.mp4
node render.mjs --video out/v.mp4 | tail -1 && node render.mjs --mux out/v.mp4 audio/mix.wav $O
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,duration:format=size -of compact $O
ffmpeg -hide_banner -nostats -i $O -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:"
ffmpeg -v error -y -i $O -vf "select='not(mod(n-9,43))',scale=216:-1,tile=10x2" -fps_mode vfr -frames:v 1 out/fim.jpg
