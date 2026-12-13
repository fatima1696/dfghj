#!/usr/bin/env python3
"""
Measures exact audio duration of audio/voiceover.mp3 via ffprobe and extracts
word-level timestamps via faster-whisper into captions.json (2-4 word phrases).
"""
import argparse
import json
import os
import subprocess
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel


def load_audio_16k_mono(audio_path: str) -> np.ndarray:
    """Decode audio via ffmpeg to 16kHz mono float32 PCM (avoids PyAV version incompatibilities)."""
    cmd = [
        "ffmpeg", "-v", "error",
        "-i", audio_path,
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "-ac", "1",
        "-ar", "16000",
        "-",
    ]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).copy()


def get_audio_duration(audio_path: str) -> float:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        audio_path,
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return round(float(out), 4)


def clean_whisper_words(raw_words: list[dict]) -> list[dict]:
    """
    Splits em-dash glued tokens ('cortex—your' -> 'cortex—', 'your'),
    merges leading-hyphen suffixes ('built' + '-in' -> 'built-in'),
    and fixes common brake/braking homophones in neuroscience context.
    """
    expanded = []
    for w in raw_words:
        txt = w["word"].strip()
        if not txt:
            continue
        if "—" in txt and not txt.endswith("—") and not txt.startswith("—"):
            parts = txt.split("—", 1)
            mid = round(w["start"] + (w["end"] - w["start"]) * 0.62, 3)
            expanded.append({"word": parts[0] + "—", "start": w["start"], "end": mid})
            expanded.append({"word": parts[1], "start": mid, "end": w["end"]})
        else:
            expanded.append(dict(w))

    merged = []
    for w in expanded:
        txt = w["word"].strip()
        if txt.startswith("-") and merged:
            merged[-1]["word"] = merged[-1]["word"] + txt
            merged[-1]["end"] = w["end"]
        else:
            merged.append(w)

    # Contextual homophone cleanup ('built-in break' -> 'built-in brake', 'front-breaking' -> 'front braking')
    for idx, w in enumerate(merged):
        low = w["word"].lower()
        prev_low = merged[idx - 1]["word"].lower() if idx > 0 else ""
        if low.startswith("break") and "built-in" in prev_low:
            w["word"] = "brake" + w["word"][5:]
        elif "front-breaking" in low:
            w["word"] = w["word"].replace("breaking", "braking").replace("Breaking", "Braking")
        elif low.startswith("breaking") and prev_low == "front":
            w["word"] = "braking" + w["word"][8:]

    return merged


def group_into_phrases(words: list[dict], max_words: int = 4, pause_gap: float = 0.26) -> list[dict]:
    phrases = []
    current = []

    strong_punct = (".", "!", "?", ";", ":", "—", "--")
    soft_punct = (",",)

    i = 0
    n = len(words)
    while i < n:
        w = words[i]
        current.append(w)
        text = w["word"].strip()
        next_w = words[i + 1] if i + 1 < n else None
        gap = (next_w["start"] - w["end"]) if next_w else 999.0

        ends_strong = text.endswith(strong_punct)
        ends_soft = text.endswith(soft_punct) and len(current) >= 2
        long_pause = gap >= pause_gap and len(current) >= 2

        split_early_for_balance = False
        if len(current) == 3 and not (ends_strong or ends_soft) and (i + 2 < n):
            w1_txt = words[i + 1]["word"].strip()
            w2_txt = words[i + 2]["word"].strip()
            w2_gap = (words[i + 3]["start"] - words[i + 2]["end"]) if (i + 3 < n) else 999.0
            if not w1_txt.endswith(strong_punct + soft_punct) and (
                w2_txt.endswith(strong_punct + soft_punct) or w2_gap >= pause_gap or (i + 2 == n - 1)
            ):
                split_early_for_balance = True

        hit_max = len(current) >= max_words

        if ends_strong or ends_soft or hit_max or long_pause or split_early_for_balance or next_w is None:
            if len(current) == 1 and phrases and len(phrases[-1]["words"]) < 4 and (
                current[0]["start"] - phrases[-1]["end"] < 0.34
            ):
                prev = phrases[-1]
                prev["words"].append(current[0])
                prev["end"] = round(current[0]["end"], 3)
                prev["text"] = " ".join(item["word"].strip() for item in prev["words"])
            else:
                phrases.append({
                    "start": round(current[0]["start"], 3),
                    "end": round(current[-1]["end"], 3),
                    "text": " ".join(item["word"].strip() for item in current),
                    "words": current,
                })
            current = []
        i += 1

    for idx in range(len(phrases) - 1):
        gap = phrases[idx + 1]["start"] - phrases[idx]["end"]
        if 0 < gap < 0.24:
            phrases[idx]["displayEnd"] = round(phrases[idx + 1]["start"] - 0.02, 3)
        else:
            phrases[idx]["displayEnd"] = round(
                min(phrases[idx]["end"] + 0.22, phrases[idx + 1]["start"] - 0.02), 3
            )
    if phrases:
        phrases[-1]["displayEnd"] = round(phrases[-1]["end"] + 0.4, 3)

    return phrases


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", default="audio/voiceover.mp3")
    parser.add_argument("--output", default="captions.json")
    parser.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "base"))
    args = parser.parse_args()

    audio_path = Path(args.audio)
    if not audio_path.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    duration = get_audio_duration(str(audio_path))
    print(f"[captions] Measured exact audio duration via ffprobe: {duration:.4f}s")

    print(f"[captions] Running faster-whisper ({args.model}) on {audio_path}...")
    audio_pcm = load_audio_16k_mono(str(audio_path))
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio_pcm,
        word_timestamps=True,
        vad_filter=True,
        initial_prompt=(
            "Alcohol doesn't just fog your mind—it physically shrinks your brain. "
            "Prefrontal cortex, your built-in brake, cerebellum, hippocampus, brainstem, "
            "drying sponge, front braking zone, thirty-six thousand adults, pint, brain aging."
        ),
    )

    raw_words = []
    segment_list = []
    for seg in segments:
        seg_words = []
        for w in (seg.words or []):
            token = w.word.strip()
            if not token:
                continue
            entry = {
                "word": token,
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3),
            }
            raw_words.append(entry)
            seg_words.append(entry)
        segment_list.append({
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
            "words": seg_words,
        })

    all_words = clean_whisper_words(raw_words)
    phrases = group_into_phrases(all_words, max_words=4)

    payload = {
        "audio": str(audio_path).replace("\\", "/"),
        "duration": duration,
        "fps": 30,
        "totalFrames": int(round(duration * 30)),
        "language": info.language,
        "wordCount": len(all_words),
        "phraseCount": len(phrases),
        "phrases": phrases,
        "segments": segment_list,
    }

    out_path = Path(args.output)
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[captions] Wrote {len(all_words)} words across {len(phrases)} phrases to {out_path}")


if __name__ == "__main__":
    main()
