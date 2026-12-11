#!/usr/bin/env bash
set -euo pipefail
# Each cut lands on a downbeat or the halfway point of a bar of the 120 BPM mix.
cd .studio/film
opts=(-nostdin -v error -y -threads 2 -filter_complex_threads 2 -filter_threads 2)
codec=(-an -c:v libx264 -threads 2 -pix_fmt yuv420p -preset veryfast -crf 16 -r 24 -video_track_timescale 24000)
if (( ! $# )); then set -- {0..9} join; fi
for clip in "$@"; do
  case $clip in
    0)
      test -s 0-047.jpg
      ffmpeg "${opts[@]}" -framerate 24 -i '0-%03d.jpg' -vf 'scale=in_range=full:out_range=limited,format=yuv420p' "${codec[@]}" shot0.mp4 ;;
    9)
      ffmpeg "${opts[@]}" -i closing.png -vf "zoompan=z='1.035-0.035*sin(on*PI/94)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=48:s=1920x1080:fps=24,fade=t=out:s=39:n=9" "${codec[@]}" shot9.mp4 ;;
    [1-8])
      test -s "$clip-167.jpg"
      ffmpeg "${opts[@]}" -framerate 24 -i "$clip-%03d.jpg" -i "caption$clip.png" \
        -filter_complex "[0:v]scale=in_range=full:out_range=limited,format=yuv420p[work];[work][1:v]overlay=y='H-h*(1-pow(1-clip((t-.12)/.34,0,1),3))*(1-pow(clip((t-2.82)/.3,0,1),3))':eof_action=repeat" \
        "${codec[@]}" "shot$clip.mp4" ;;
    join)
      printf "file 'shot%s.mp4'\n" {0..9} > sequence.txt
      node ../../tools/music.cjs > ../music.pcm
      ffmpeg "${opts[@]}" -f concat -safe 1 -i sequence.txt -f f32le -ar 44100 -ac 2 -i ../music.pcm \
        -map 0:v -map 1:a -c:v copy -af loudnorm=I=-16:TP=-2:LRA=7,aresample=44100 -c:a aac -b:a 256k -movflags +faststart \
        -metadata title=Playground -metadata artist=nayuengin ../../promo.mp4
      continue ;;
    *) exit 2 ;;
  esac
  n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "shot$clip.mp4")
  echo "Shot $clip, $n frames"
  if [[ $clip = 0 || $clip = 9 ]]; then test "$n" = 48; else test "$n" = 168; fi
done
