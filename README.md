# How Alcohol Powers Down & Shrinks Your Brain — 2.5D Vector Motion Graphics (9:16, 30fps)

1080×1920 (`9:16`), `30fps` documentary explainer video built from scratch using **2.5D Layered Vector Motion Graphics** (HTML5 Canvas 2D & Bézier paths—zero 3D primitives or toon spheres) and rendered deterministically via **Playwright Chromium + FFmpeg** locally or on **GitHub Actions**.

## Pipeline Overview

1. **Auto-Synced Audio, Duration & Word-Level Captions (`scripts/extract_captions.py`)**
   - Measures the exact duration of `audio/voiceover.mp3` via `ffprobe` for 1:1 audio-video synchronization (`~65s`).
   - Runs `faster-whisper` (`word_timestamps=True`) to extract exact word-level timestamps into `captions.json` grouped into balanced 2–4 word top-third phrases.
   - If you replace `audio/voiceover.mp3` with an ElevenLabs or Gemini TTS render of the script, running `npm run captions` (or triggering GitHub Actions) automatically re-measures duration, regenerates `captions.json`, and locks all 10 visual beats to the spoken timestamps.

2. **Locked 2.5D Documentary Vector Engine (`src/`)**
   - `src/brain.js` — Multi-layer Bézier anatomical brain (frontal, parietal, occipital, temporal lobes, striated cerebellum, brainstem, C-shaped lateral ventricle, hippocampus, and 27 branching cortical sulci/gyri fold lines inside a multi-walled translucent skull cutaway) with `(1)–(4)` sequence callouts dimming from warm amber-gold (`#f6c453`) to cold slate-blue.
   - `src/character.js` — Sleek 2.5D illustrated man (warm ochre/amber t-shirt, dark trousers, clean white sneakers) with 100% flush facial features (eye, thin brow, integrated profile nose, animated mouth, stippled beard stubble) and 2-bone IK multi-joint kinematics (idle glass raise, laughing louder with golden sound-wave arcs & speech bubbles, stumbling boat-balance walk, upper-body X-ray, and firmly pushing the glass away).
   - `src/props.js` — Multi-plane `#15110e` late-night bar/lounge (brickwork, 20-sector dartboard, glowing backlit bottle shelf, mahogany bar counter, brass footrail, red cushioned barstool, overhead pendant lamp cone with drifting dust motes) plus medical/infographic scenes (night-memory Polaroids & live `REC` clock, ribcage/lung X-ray & sinusoidal `BREATHING` oscilloscope, flipping `YEAR 1 -> YEAR 10` calendar, drying porous sponge, `36,678 ADULTS` UK Biobank study & `1 UNIT vs 2 UNITS (+2 YEARS)` comparison, `DAY 1 -> DAY 14` recovery tracker, and chat/profile follow outro).
   - `src/scenes.js` & `src/main.js` — Full 10-beat granular timeline and continuous parallax camera choreography driven deterministically via `window.setTime(t)`.
   - `src/captions.js` — Top-third centered crisp white sans-serif captions (`y = 248`) with active-word box & amber-gold highlight strictly driven by `captions.json`.

3. **Commands**
   ```bash
   npm install
   npm run captions   # Extract captions.json from audio/voiceover.mp3 via faster-whisper
   npm run preview    # Render 5 verification PNGs (t = 5, 16, 35, 47, 54) into preview/
   npm run render     # Render full 1080x1920 30fps output.mp4 muxed 1:1 with audio/voiceover.mp3
   ```
