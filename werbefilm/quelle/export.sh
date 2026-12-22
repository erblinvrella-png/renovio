#!/bin/sh
# Bildstücke + Ton -> H.264/AAC-MP4 in zwei Durchgängen.  sh export.sh [bildordner] [ton.wav] [ziel.mp4] [kbit/s]
set -e
B=${1:-bild}; A=${2:-ton/mix.wav}; Z=${3:-../renovio-werbefilm.mp4}; R=${4:-5600}
L=$(mktemp -d); for f in "$B"/c?????.mkv; do echo "file '$(realpath "$f")'"; done > "$L/liste.txt"
V="scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p"
X="chroma-qp-offset=-6:aq-mode=3:aq-strength=0.9:psy-rd=0.8,0.0:deblock=-1,-1:rc-lookahead=60:me=umh:subme=9:ref=4:bframes=6:trellis=2"
O="-c:v libx264 -preset slow -profile:v high -level 4.1 -b:v ${R}k -maxrate $((R*25/10))k -bufsize $((R*3))k -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
ffmpeg -v error -y -f concat -safe 0 -i "$L/liste.txt" -vf "$V" $O -x264-params "$X" -pass 1 -passlogfile "$L/x" -an -f null /dev/null
ffmpeg -v error -y -f concat -safe 0 -i "$L/liste.txt" -i "$A" -map 0:v -map 1:a -vf "$V" $O -x264-params "$X" -pass 2 -passlogfile "$L/x" -af volume=-0.2dB -c:a aac -b:a 256k -ar 48000 -movflags +faststart -metadata title="Renovio – Die Linie" -metadata:s:a:0 language=deu "$Z"
ls -l "$Z"
