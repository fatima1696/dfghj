#!/usr/bin/env python3
"""
Synthesizes audio/voiceover.mp3 (~64.4s) from the Reworded Script with calm, grounded
male documentary narration, slightly low-mid pitch, and deliberate pauses aligned to all 10 beats.
"""
import asyncio
import shutil
import subprocess
import tempfile
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
PITCH = "-4Hz"

# Calibrated pacing (~64.4s total) so spoken phrases align naturally with Beats 1-10
# and verification frames t = 5, 16, 35, 47, 54 hit exact narrated actions.
SCRIPT_SEGMENTS = [
    ("Alcohol doesn’t just fog your mind—it physically shrinks your brain.", "+25%", 0.28),
    ("And before that happens, it powers down your brain piece by piece, in the exact same sequence every time.", "+26%", 0.30),
    ("First to go offline is the prefrontal cortex—your built-in brake. So you laugh louder, overshare, and order another round.", "+32%", 0.28),
    ("Next is the cerebellum, which controls balance—suddenly walking feels like crossing a moving boat.", "+28%", 0.36),
    ("Then the hippocampus stops hitting record, leaving whole hours of the night completely blank.", "+18%", 0.42),
    ("Last to shut down is the brainstem—the center that keeps you breathing, which is why severe drinking can turn fatal.", "+18%", 0.45),
    ("Repeat that night for years,", "+12%", 0.32),
    ("and your brain actually shrinks like a drying sponge—mostly in that front braking zone—while fluid fills the empty gaps.", "-4%", 0.52),
    ("A study of over thirty-six thousand adults found that jumping from half a beer a day to a full pint equaled two extra years of brain aging.", "-6%", 0.50),
    ("The hopeful part? Stop drinking, and within weeks your brain starts recovering lost volume.", "+0%", 0.48),
    ("Send this to a friend who thinks one more drink changes nothing, and follow for more brain science.", "-6%", 0.55),
]


async def synth_segment(text: str, rate: str, raw_mp3: Path, trimmed_wav: Path):
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=rate, pitch=PITCH)
            await communicate.save(str(raw_mp3))
            break
        except Exception:
            if attempt == 3:
                raise
            await asyncio.sleep(1.0)
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_mp3),
            "-af", "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB,areverse",
            "-ar", "44100", "-ac", "2",
            str(trimmed_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def make_silence(duration: float, out_wav: Path):
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
            "-t", f"{duration:.3f}",
            str(out_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


async def main():
    out_mp3 = Path(__file__).resolve().parent.parent / "audio" / "voiceover.mp3"
    out_mp3.parent.mkdir(parents=True, exist_ok=True)

    tmp_dir = Path(tempfile.mkdtemp(prefix="alcohol_vo_"))
    try:
        concat_entries = []
        lead_in = tmp_dir / "lead_in.wav"
        make_silence(0.08, lead_in)
        concat_entries.append(lead_in)

        for idx, (text, rate, pause_sec) in enumerate(SCRIPT_SEGMENTS):
            raw_mp3 = tmp_dir / f"seg_{idx:02d}.mp3"
            seg_wav = tmp_dir / f"seg_{idx:02d}.wav"
            pause_wav = tmp_dir / f"pause_{idx:02d}.wav"
            await synth_segment(text, rate, raw_mp3, seg_wav)
            make_silence(pause_sec, pause_wav)
            concat_entries.append(seg_wav)
            concat_entries.append(pause_wav)

        concat_txt = tmp_dir / "concat.txt"
        concat_txt.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in concat_entries),
            encoding="utf-8",
        )

        subprocess.run(
            [
                "ffmpeg", "-y",
                "-f", "concat", "-safe", "0",
                "-i", str(concat_txt),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100",
                str(out_mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        dur = subprocess.check_output(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(out_mp3),
            ],
            text=True,
        ).strip()
        print(f"[voiceover] Generated {out_mp3} (duration = {float(dur):.3f}s)")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    asyncio.run(main())
