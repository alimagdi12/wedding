"""
Assemble the 25-second wedding film with ffmpeg.

  1. Render the cards:  node render-cards.mjs && node render-captions.mjs
     (needs puppeteer-core:  npm i puppeteer-core  — and Chrome installed)
  2. Build the film:    python build.py
     (needs ffmpeg on PATH, or set FFMPEG=/path/to/ffmpeg)

Output: ../../public/assets/video/our-film.mp4
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FF = os.environ.get("FFMPEG", "ffmpeg")
PH = os.path.join(ROOT, "public", "assets", "photos")
CLIP = os.path.join(ROOT, "images", "our-film-source.mp4")  # the upright original clip
MUSIC = os.path.join(ROOT, "public", "assets", "music", "heartwarming.mp3")
OUT = os.path.join(ROOT, "public", "assets", "video", "our-film.mp4")
FPS = 30
XF = 0.8  # crossfade seconds

# (kind, source, duration, caption overlay, zoom direction)
segments = [
    ("card", f"{HERE}/title.png", 4.2, None, "in"),
    ("land", f"{PH}/hero-landscape.jpg", 3.6, f"{HERE}/c1.png", "in"),
    ("port", f"{PH}/hero-portrait.jpg", 3.6, f"{HERE}/c2.png", "out"),
    ("port", f"{PH}/memory-01.jpg", 3.2, f"{HERE}/c3.png", "in"),
    ("port", f"{PH}/memory-02.jpg", 3.2, f"{HERE}/c4.png", "out"),
    ("port", f"{PH}/memory-04.jpg", 3.2, f"{HERE}/c5.png", "in"),
    ("clip", CLIP, 5.6, None, None),
    ("card", f"{HERE}/end.png", 4.2, None, "in"),
]

inputs, filters, cap_inputs = [], [], {}
idx = 0
for i, (kind, src, dur, cap, zoom) in enumerate(segments):
    inputs += ["-i", src]  # stills are one frame; zoompan generates the motion
    seg_in = idx
    idx += 1
    if cap:
        inputs += ["-loop", "1", "-framerate", str(FPS), "-t", str(dur), "-i", cap]
        cap_inputs[i] = idx
        idx += 1

    frames = int(round(dur * FPS))
    z = f"1+0.13*on/{frames}" if zoom == "in" else f"1.13-0.13*on/{frames}"
    zp = f"zoompan=z='{z}':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps={FPS}"

    if kind == "card":
        filters.append(f"[{seg_in}:v]format=rgb24,{zp},setsar=1[s{i}]")
    elif kind == "land":
        filters.append(
            f"[{seg_in}:v]scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,format=rgb24,{zp},setsar=1[s{i}]"
        )
    elif kind == "port":
        filters.append(
            f"[{seg_in}:v]split[bgsrc][fgsrc];"
            f"[bgsrc]scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,gblur=sigma=70,eq=brightness=-0.22:saturation=0.85[bg];"
            f"[fgsrc]crop=iw:min(ih\\,iw*4/3):0:(ih-min(ih\\,iw*4/3))*0.3,scale=-2:2080,pad=iw+16:ih+16:8:8:color=#c9a96a[fg];"
            f"[bg][fg]overlay=(W-w)/2:(H-h)/2,format=rgb24,{zp},setsar=1[s{i}]"
        )
    elif kind == "clip":
        filters.append(
            f"[{seg_in}:v]trim=start=0.7:end={0.7 + dur},setpts=PTS-STARTPTS,fps={FPS},"
            f"scale=1920:1080:flags=lanczos,unsharp=5:5:0.35,setsar=1[s{i}]"
        )
    if cap:
        ci = cap_inputs[i]
        filters.append(
            f"[{ci}:v]format=rgba,fade=t=in:st=0.6:d=0.7:alpha=1,fade=t=out:st={dur - 1.1:.2f}:d=0.7:alpha=1[c{i}];"
            f"[s{i}][c{i}]overlay=0:0:shortest=1:format=auto[v{i}]"
        )
    else:
        filters.append(f"[s{i}]null[v{i}]")

# crossfade chain
prev, total = "v0", segments[0][2]
for k in range(1, len(segments)):
    offset = total - XF
    trans = "fadeblack" if k == len(segments) - 1 else "fade"
    out = f"x{k}" if k < len(segments) - 1 else "xall"
    filters.append(f"[{prev}][v{k}]xfade=transition={trans}:duration={XF}:offset={offset:.3f}[{out}]")
    prev, total = out, offset + segments[k][2]
LEN = total
print("film length", round(LEN, 2), "s")

# warm grade, vignette, grain, fades
filters.append(
    f"[xall]eq=contrast=1.03:saturation=1.05,colorbalance=rs=.02:bs=-.03:rm=.015:bm=-.02,"
    f"vignette=angle=PI/4.6,noise=alls=5:allf=t+u,"
    f"fade=t=in:st=0:d=0.9,fade=t=out:st={LEN - 0.9:.2f}:d=0.9,format=yuv420p[vout]"
)
inputs += ["-i", MUSIC]
filters.append(
    f"[{idx}:a]atrim=0:{LEN:.2f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=2.5,afade=t=out:st={LEN - 3:.2f}:d=3,volume=0.9[aout]"
)

cmd = [FF, "-y", "-hide_banner", "-loglevel", "error", "-stats"] + inputs + [
    "-filter_complex", ";".join(filters),
    "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-profile:v", "high", "-level", "4.0",
    "-pix_fmt", "yuv420p", "-r", str(FPS),
    "-c:a", "aac", "-b:a", "128k",
    "-movflags", "+faststart", "-shortest", OUT,
]
sys.exit(subprocess.call(cmd))
