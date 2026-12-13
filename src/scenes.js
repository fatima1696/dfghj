// Full 10-Beat Granular Timeline & Continuous Parallax Camera Choreography
// Dynamically anchored to faster-whisper word timestamps in captions.json so audio & visuals stay 1:1 synced.

import {
  clamp,
  lerp,
  invLerp,
  smoothstep,
  smootherstep,
  easeInOutCubic,
  easeOutCubic,
  drawRoundedRect,
} from './math.js';
import { drawAnatomicalBrain, drawBrainSequenceCallouts } from './brain.js';
import {
  drawBarEnvironment,
  drawMemoryPolaroidsAndRec,
  drawLungXrayAndBreathingMonitor,
  drawHangingCalendarScene,
  drawDryingSponge,
  drawBiobankStudyScene,
  drawRecoveryTrackerOverlay,
  drawOutroShareAndFollow,
} from './props.js';
import { drawCharacter } from './character.js';

let cachedCaptionsRef = null;
let cachedAnchors = null;

function findPhraseTime(words, sequence, minTime = 0, fallback = 0) {
  if (!words || words.length === 0) return fallback;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const targets = sequence.map(norm);

  for (let i = 0; i <= words.length - targets.length; i++) {
    if (words[i].start < minTime - 0.5) continue;
    let ok = true;
    for (let k = 0; k < targets.length; k++) {
      const wNorm = norm(words[i + k].word);
      if (!wNorm.includes(targets[k])) {
        ok = false;
        break;
      }
    }
    if (ok) return words[i].start;
  }
  return fallback;
}

export function getBeatAnchors(captionsData) {
  if (captionsData && captionsData === cachedCaptionsRef && cachedAnchors) {
    return cachedAnchors;
  }

  const dur = captionsData?.duration || 64.6;
  const s = dur / 64.6;

  // Flatten words from phrases
  const words = [];
  if (captionsData?.phrases) {
    for (const p of captionsData.phrases) {
      for (const w of p.words || []) words.push(w);
    }
  }

  const hookZoom = findPhraseTime(words, ['physically', 'shrinks'], 1.0, 2.1 * s);
  const seqStart = findPhraseTime(words, ['powers', 'down'], 3.0, 4.4 * s);
  const b2Start = findPhraseTime(words, ['first', 'to', 'go'], 7.0, 9.3 * s);
  const b2Laugh = findPhraseTime(words, ['so', 'you', 'laugh'], b2Start, 12.6 * s);
  const b3Start = findPhraseTime(words, ['next', 'is', 'the'], b2Laugh, 15.1 * s);
  const b3Walk = findPhraseTime(words, ['suddenly', 'walking'], b3Start, 17.3 * s);
  const b4Start = findPhraseTime(words, ['then', 'the', 'hippocampus'], b3Start + 2, 20.6 * s);
  const b5Start = findPhraseTime(words, ['last', 'to', 'shut'], b4Start + 2, 25.6 * s);
  const b5Lungs = findPhraseTime(words, ['keeps', 'you', 'breathing'], b5Start, 27.6 * s);
  const b6Start = findPhraseTime(words, ['repeat', 'that', 'night'], b5Start + 2, 31.2 * s);
  const b7Start = findPhraseTime(words, ['and', 'your', 'brain'], b6Start + 1, 33.8 * s);
  const b7Ventricle = findPhraseTime(words, ['mostly', 'in', 'that'], b7Start + 1.5, 37.6 * s);
  const b8Start = findPhraseTime(words, ['study', 'of', 'over'], b7Start + 4, 42.2 * s) - 0.16;
  const b8Compare = findPhraseTime(words, ['jumping', 'from'], b8Start + 1.5, 45.6 * s) - 0.25;
  const b9Start = findPhraseTime(words, ['hopeful', 'part'], b8Start + 5, 51.6 * s) - 0.18;
  const b9Recover = findPhraseTime(words, ['within', 'weeks'], b9Start + 1, 53.6 * s) - 0.35;
  const b10Start = findPhraseTime(words, ['send', 'this', 'to'], b9Start + 3, 57.8 * s) - 0.1;
  const b10Follow = findPhraseTime(words, ['follow', 'for'], b10Start + 1.5, 61.5 * s) - 0.55;

  const anchors = {
    dur,
    hookZoom,
    seqStart,
    b2Start,
    b2Laugh,
    b3Start,
    b3Walk,
    b4Start,
    b5Start,
    b5Lungs,
    b6Start,
    b7Start,
    b7Ventricle,
    b8Start,
    b8Compare,
    b9Start,
    b9Recover,
    b10Start,
    b10Follow,
  };

  if (captionsData) {
    cachedCaptionsRef = captionsData;
    cachedAnchors = anchors;
  }
  return anchors;
}

// Transform world scene through a virtual 2.5D camera focused on (focusX, focusY) with zoom
// placing the focused world point at (screenX, screenY) on the 1080x1920 frame.
function applyCameraTransform(ctx, cam) {
  const { focusX = 540, focusY = 960, screenX = 540, screenY = 960, zoom = 1, roll = 0 } = cam;
  ctx.translate(screenX, screenY);
  if (Math.abs(roll) > 0.0001) ctx.rotate(roll);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);
}

// Soft cinematic vignette & whip-pan blur streak helper
function drawCinematicVignetteAndWhip(ctx, whipAmount = 0) {
  if (whipAmount > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(whipAmount, 0, 1) * 0.72;
    const grad = ctx.createLinearGradient(0, 0, 1080, 0);
    grad.addColorStop(0, '#0d0907');
    grad.addColorStop(0.5, '#3b2618');
    grad.addColorStop(1, '#0d0907');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    for (let i = 0; i < 18; i++) {
      const sy = 120 + i * 96;
      ctx.fillStyle = `rgba(246, 196, 83, ${0.18 * whipAmount})`;
      ctx.fillRect(0, sy, 1080, 10);
    }
    ctx.restore();
  }

  // Subtle vertical documentary edge vignette (keeps top-third captions ultra-legible!)
  const topVig = ctx.createLinearGradient(0, 0, 0, 390);
  topVig.addColorStop(0, 'rgba(10, 7, 5, 0.78)');
  topVig.addColorStop(0.65, 'rgba(10, 7, 5, 0.26)');
  topVig.addColorStop(1, 'rgba(10, 7, 5, 0)');
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, 1080, 390);

  const botVig = ctx.createLinearGradient(0, 1680, 0, 1920);
  botVig.addColorStop(0, 'rgba(10, 7, 5, 0)');
  botVig.addColorStop(1, 'rgba(10, 7, 5, 0.58)');
  ctx.fillStyle = botVig;
  ctx.fillRect(0, 1680, 1080, 240);
}

export function renderTimelineScene(ctx, time, captionsData = null) {
  const A = getBeatAnchors(captionsData);

  // Character's default standing head/brain coordinates in world space:
  // x = 345, floorY = 1660 -> head center ~ (342, 725), brain center ~ (328, 675)
  const charBaseX = 345;
  const floorY = 1660;
  const headFocusX = 342;
  const headFocusY = 710;

  let whipStreak = 0;

  // =========================================================================
  // BEATS 1 - 5: CONTINUOUS PARALLAX CAMERA IN LATE-NIGHT BAR + SKULL X-RAY
  // =========================================================================
  if (time < A.b6Start) {
    let cam = {
      focusX: 540,
      focusY: 1020,
      screenX: 540,
      screenY: 1020,
      zoom: 1.0,
      roll: 0,
      parallaxX: 0,
    };

    let pose = 'idle_drink';
    let poseProgress = 0;
    let charX = charBaseX;
    let xrayAlpha = 0;
    let showCounter = true;
    let showStool = true;
    let showGlass = true;

    const brainProps = {
      highlight1: 0,
      highlight2: 0,
      highlight3: 0,
      highlight4: 0,
      dim1: 0,
      dim2: 0,
      dim3: 0,
      dim4: 0,
    };
    let calloutProps = null;

    // -----------------------------------------------------------------------
    // BEAT 1: Hook at Bar Counter -> Smooth Zoom into Skull X-Ray (1 -> 2 -> 3 -> 4)
    // -----------------------------------------------------------------------
    if (time < A.b2Start) {
      pose = 'idle_drink';
      poseProgress = invLerp(0, A.hookZoom + 0.6, time);

      const zoomIn = smootherstep(A.hookZoom - 0.25, A.hookZoom + 1.45, time);
      xrayAlpha = smoothstep(A.hookZoom - 0.1, A.hookZoom + 1.0, time);

      // Zoom smoothly onto head/brain, placing head at screenY = 1090 so top-third captions never touch head!
      cam.zoom = lerp(1.0, 2.88, zoomIn);
      cam.focusX = lerp(540, headFocusX + 8, zoomIn);
      cam.focusY = lerp(1020, headFocusY + 12, zoomIn);
      cam.screenX = 540;
      cam.screenY = lerp(1020, 1085, zoomIn);
      cam.parallaxX = zoomIn * -55;

      // Light up (1) Prefrontal, (2) Cerebellum, (3) Hippocampus, (4) Brainstem in sequence!
      const seqOrigin = A.seqStart - 0.42;
      const seqSpan = Math.max(1.5, A.b2Start - seqOrigin);
      const s1 = smoothstep(seqOrigin, seqOrigin + seqSpan * 0.14, time);
      const s2 = smoothstep(seqOrigin + seqSpan * 0.22, seqOrigin + seqSpan * 0.38, time);
      const s3 = smoothstep(seqOrigin + seqSpan * 0.44, seqOrigin + seqSpan * 0.6, time);
      const s4 = smoothstep(seqOrigin + seqSpan * 0.66, seqOrigin + seqSpan * 0.82, time);

      brainProps.highlight1 = s1;
      brainProps.highlight2 = s2;
      brainProps.highlight3 = s3;
      brainProps.highlight4 = s4;

      let activeIdx = 0;
      if (s4 > 0.4) activeIdx = 4;
      else if (s3 > 0.4) activeIdx = 3;
      else if (s2 > 0.4) activeIdx = 2;
      else if (s1 > 0.2) activeIdx = 1;

      if (s1 > 0.01) {
        calloutProps = {
          show1: s1,
          show2: s2,
          show3: s3,
          show4: s4,
          activeIndex: activeIdx,
          showLabels: true,
          showNumbers: true,
        };
      }
    }
    // -----------------------------------------------------------------------
    // BEAT 2: Prefrontal Cortex (1) Dims -> Pull Out to Laughing Louder & Another Round
    // -----------------------------------------------------------------------
    else if (time < A.b3Start - 0.55) {
      xrayAlpha = 1;
      const dimP = smoothstep(A.b2Start, A.b2Start + 1.15, time);
      const pullOut = smootherstep(A.b2Laugh - 0.55, A.b2Laugh + 0.65, time);

      brainProps.highlight1 = (1 - dimP) * (1 - pullOut);
      brainProps.dim1 = dimP;

      cam.zoom = lerp(2.95, 1.05, pullOut);
      cam.focusX = lerp(headFocusX + 35, 520, pullOut);
      cam.focusY = lerp(headFocusY - 5, 1020, pullOut);
      cam.screenX = 540;
      cam.screenY = lerp(1070, 1020, pullOut);
      cam.parallaxX = lerp(-60, 0, pullOut);

      if (pullOut < 0.96) {
        calloutProps = {
          show1: 1 - pullOut,
          dim1: dimP,
          activeIndex: dimP < 0.6 ? 1 : 0,
          showLabels: true,
          showNumbers: true,
        };
      }

      if (time >= A.b2Laugh - 0.35) {
        pose = 'laugh_order';
        poseProgress = invLerp(A.b2Laugh - 0.2, A.b3Start - 0.6, time);
      } else {
        pose = 'idle_drink';
        poseProgress = 1;
      }
    }
    // -----------------------------------------------------------------------
    // BEAT 3: Tight Zoom into (2) Cerebellum Dimming -> Pull Back to Stumbling Boat Walk!
    // -----------------------------------------------------------------------
    else if (time < A.b4Start) {
      xrayAlpha = 1;
      brainProps.dim1 = 1;

      const cbZoomStart = A.b3Start - 0.55;
      const walkTrigger = A.b3Start + 0.12;
      const zoomIn = smootherstep(cbZoomStart, cbZoomStart + 0.36, time);
      const dim2 = smoothstep(cbZoomStart + 0.2, cbZoomStart + 0.68, time);
      const pullBack = smootherstep(walkTrigger, walkTrigger + 0.28, time);

      brainProps.highlight2 = (1 - dim2) * zoomIn;
      brainProps.dim2 = dim2;

      const walkP = invLerp(walkTrigger, A.b4Start, time);

      if (pullBack > 0.05) {
        pose = 'stumble_walk';
        poseProgress = walkP;
        charX = lerp(315, 575, walkP);
        // Open bar floor during stumbling walk so bent knees & tilted sneakers are 100% clear!
        showCounter = pullBack < 0.4;
        showStool = pullBack < 0.4;
      } else {
        pose = 'idle_drink';
        poseProgress = 1;
      }

      const closeZoom = lerp(1.05, 3.15, zoomIn);
      cam.zoom = lerp(closeZoom, 1.04, pullBack);
      cam.focusX = lerp(headFocusX - 42, charX + 25, pullBack);
      cam.focusY = lerp(headFocusY + 26, 1060, pullBack);
      cam.screenX = 540;
      cam.screenY = lerp(1075, 1060, pullBack);
      // Pitching boat-deck camera roll during stumbling walk!
      cam.roll = pullBack * Math.sin(time * 3.74) * 0.038;
      cam.parallaxX = lerp(-40, (charX - 345) * 0.85, pullBack);

      calloutProps = {
        show2: zoomIn,
        dim2,
        activeIndex: dim2 < 0.55 ? 2 : 0,
        showLabels: pullBack < 0.75,
        showNumbers: true,
      };
    }
    // -----------------------------------------------------------------------
    // BEAT 4: Macro Zoom into (3) Hippocampus + Live REC Timestamp + Blanking Polaroids
    // -----------------------------------------------------------------------
    else if (time < A.b5Start) {
      xrayAlpha = 1;
      pose = 'xray_standing';
      showGlass = false;

      const macroIn = smootherstep(A.b4Start - 0.05, A.b4Start + 0.75, time);
      const dim3 = smoothstep(A.b4Start + 0.65, A.b4Start + 1.65, time);

      brainProps.dim1 = 1;
      brainProps.dim2 = 1;
      brainProps.highlight3 = (1 - dim3) * macroIn;
      brainProps.dim3 = dim3;

      cam.zoom = lerp(1.1, 3.85, macroIn);
      cam.focusX = lerp(420, headFocusX - 18, macroIn);
      cam.focusY = lerp(980, headFocusY - 22, macroIn);
      cam.screenX = 540;
      cam.screenY = lerp(1020, 935, macroIn);
      cam.parallaxX = -75 * macroIn;

      calloutProps = {
        show3: macroIn,
        dim3,
        activeIndex: dim3 < 0.5 ? 3 : 0,
        showLabels: true,
        showNumbers: false,
      };
    }
    // -----------------------------------------------------------------------
    // BEAT 5: Zoom to (4) Brainstem Dimming -> Upper-Body Lung X-Ray & Breathing Wave
    // -----------------------------------------------------------------------
    else {
      xrayAlpha = 1;
      pose = 'xray_standing';
      showGlass = true;

      const dim4 = smoothstep(A.b5Start + 0.25, A.b5Start + 1.25, time);
      const pullToChest = smootherstep(A.b5Lungs - 0.65, A.b5Lungs + 0.45, time);

      brainProps.dim1 = 1;
      brainProps.dim2 = 1;
      brainProps.dim3 = 1;
      brainProps.highlight4 = 1 - dim4;
      brainProps.dim4 = dim4;

      charX = lerp(345, 485, pullToChest);
      showCounter = true;
      showStool = false;

      cam.zoom = lerp(3.45, 1.24, pullToChest);
      cam.focusX = lerp(headFocusX - 6, 495, pullToChest);
      cam.focusY = lerp(headFocusY + 28, 1085, pullToChest);
      cam.screenX = 540;
      cam.screenY = lerp(890, 1080, pullToChest);
      cam.parallaxX = lerp(-60, 45, pullToChest);

      if (pullToChest < 0.85) {
        calloutProps = {
          show4: 1 - pullToChest,
          dim4,
          activeIndex: dim4 < 0.55 ? 4 : 0,
          showLabels: true,
          showNumbers: true,
        };
      }
    }

    // Render world through 2.5D virtual camera
    ctx.save();
    applyCameraTransform(ctx, cam);

    drawBarEnvironment(ctx, {
      camX: cam.parallaxX,
      camY: 0,
      floorY,
      showCounter,
      showStool,
      showSpotlight: true,
      spotlightAlpha: pose === 'stumble_walk' ? 0.55 : 1,
      time,
    });

    drawCharacter(ctx, {
      x: charX,
      floorY,
      scale: 1,
      pose,
      poseProgress,
      xrayAlpha,
      brainProps,
      calloutProps,
      showGlass,
      time,
    });

    ctx.restore();

    // Screen-space medical UI overlays for Beat 4 (Polaroids + REC) & Beat 5 (Lungs + Breathing Monitor)
    if (time >= A.b4Start && time < A.b5Start) {
      const b4Prog = invLerp(A.b4Start + 0.3, A.b5Start - 0.15, time);
      drawMemoryPolaroidsAndRec(ctx, { progress: b4Prog, time });
    } else if (time >= A.b5Start) {
      const chestVis = smoothstep(A.b5Lungs - 0.45, A.b5Lungs + 0.35, time);
      const slowdown = smoothstep(A.b5Lungs + 0.35, A.b6Start - 0.25, time);
      drawLungXrayAndBreathingMonitor(ctx, {
        chestX: 482,
        chestY: 1125,
        brainstemX: 478,
        brainstemY: 702,
        slowdown,
        alpha: chestVis,
        time,
      });
      whipStreak = smoothstep(A.b6Start - 0.18, A.b6Start, time);
    }
  }
  // =========================================================================
  // BEAT 6: WHIP-CUT TO HANGING CALENDAR FLIPPING RAPIDLY (YEAR 1 -> YEAR 10)
  // =========================================================================
  else if (time < A.b7Start) {
    const b6Prog = invLerp(A.b6Start, A.b7Start - 0.1, time);
    whipStreak = Math.max(
      1 - smoothstep(A.b6Start, A.b6Start + 0.18, time),
      smoothstep(A.b7Start - 0.16, A.b7Start, time)
    );
    drawHangingCalendarScene(ctx, { progress: b6Prog, time });
  }
  // =========================================================================
  // BEAT 7: SHRINKING DRYING SPONGE -> MACRO ZOOM ON VENTRICLE & FRONTAL CORTEX
  // =========================================================================
  else if (time < A.b8Start) {
    // Moody warm dark wood study backdrop
    const bg = ctx.createRadialGradient(540, 820, 90, 540, 960, 1080);
    bg.addColorStop(0, '#2c1c13');
    bg.addColorStop(0.65, '#17100c');
    bg.addColorStop(1, '#0c0806');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    const dryP = smoothstep(A.b7Start - 0.35, A.b7Ventricle - 0.2, time);
    const zoomInside = smootherstep(A.b7Ventricle - 0.15, A.b7Ventricle + 1.15, time);
    const shrinkP = smoothstep(A.b7Start - 0.25, A.b8Start - 0.4, time);
    const ventExpand = smoothstep(A.b7Start - 0.15, A.b8Start - 0.35, time);

    // Porous yellow/green drying sponge below brain (fades/pushes down smoothly as camera zooms inside brain)
    drawDryingSponge(ctx, {
      x: 540,
      y: lerp(1365, 1760, zoomInside),
      dryProgress: dryP,
      alpha: 1 - zoomInside * 0.95,
      time,
    });

    // Anatomical brain above sponge -> smoothly zooms into macro subcortical Ventricle + shrinking Prefrontal Cortex!
    const brainX = lerp(540, 495, zoomInside);
    const brainY = lerp(755, 985, zoomInside);
    const brainScale = lerp(2.15, 3.25, zoomInside);

    drawAnatomicalBrain(ctx, {
      x: brainX,
      y: brainY,
      scale: brainScale,
      showSkull: false,
      showSubcortical: true,
      frontalShrink: shrinkP,
      globalShrink: shrinkP * 0.65,
      ventricleExpand: ventExpand,
      csfFill: ventExpand,
      dim1: shrinkP * 0.65,
      showOriginalOutline: shrinkP > 0.08,
      outlineColor: 'rgba(246, 196, 83, 0.85)',
      time,
    });

    // Clean callouts for VENTRICLE & SHRINKING PREFRONTAL CORTEX (matches frame_08!)
    if (zoomInside > 0.15) {
      ctx.save();
      ctx.globalAlpha = smoothstep(0.15, 0.55, zoomInside);

      // VENTRICLE leader callout
      const vx = brainX - 85;
      const vy = brainY - 56;
      const lx = 245;
      const ly = brainY - 135;

      ctx.beginPath();
      ctx.moveTo(lx + 95, ly + 8);
      ctx.lineTo(vx, vy);
      ctx.strokeStyle = '#8fd0ff';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#8fd0ff';
      ctx.fill();

      ctx.font = `800 30px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#120c09';
      ctx.lineWidth = 6;
      ctx.strokeText('VENTRICLE (FLUID)', lx, ly);
      ctx.fillStyle = '#a8dcff';
      ctx.fillText('VENTRICLE (FLUID)', lx, ly);

      // PREFRONTAL GAP callout on right
      const fx = brainX + 385;
      const fy = brainY - 85;
      ctx.strokeText('SHRUNKEN CORTEX', 805, brainY - 295);
      ctx.fillStyle = '#f6c453';
      ctx.fillText('SHRUNKEN CORTEX', 805, brainY - 295);

      ctx.beginPath();
      ctx.moveTo(805, brainY - 275);
      ctx.lineTo(fx, fy);
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx, fy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
  // =========================================================================
  // BEAT 8: 36,678 ADULTS COUNTER GRID -> 1 UNIT vs. 2 UNITS (+2 YEARS)
  // =========================================================================
  else if (time < A.b9Start) {
    // Map counter phase [b8Start..b8Compare] -> [0..0.42] and compare phase [b8Compare..b9Start] -> [0.42..1.0]
    let b8Prog = 0;
    if (time < A.b8Compare) {
      b8Prog = lerp(0, 0.4, invLerp(A.b8Start, A.b8Compare, time));
    } else {
      b8Prog = lerp(0.4, 1.0, invLerp(A.b8Compare, A.b9Start - 0.15, time));
    }
    drawBiobankStudyScene(ctx, { progress: b8Prog, time });
  }
  // =========================================================================
  // BEAT 9: PUSH BEER GLASS AWAY -> ZOOM INTO SKULL X-RAY DAY 1 -> DAY 14 RECOVERY
  // =========================================================================
  else if (time < A.b10Start) {
    const pushProg = invLerp(A.b9Start, A.b9Recover, time);
    const zoomIn = smootherstep(A.b9Recover - 0.85, A.b9Recover + 0.15, time);
    const recProg = invLerp(A.b9Recover - 0.35, A.b10Start - 0.25, time);
    const healed = easeOutCubic(recProg);

    const cam = {
      zoom: lerp(1.04, 2.78, zoomIn),
      focusX: lerp(540, headFocusX + 10, zoomIn),
      focusY: lerp(1030, headFocusY + 25, zoomIn),
      screenX: 540,
      screenY: lerp(1030, 1020, zoomIn),
      roll: 0,
      parallaxX: zoomIn * -50,
    };

    ctx.save();
    applyCameraTransform(ctx, cam);

    drawBarEnvironment(ctx, {
      camX: cam.parallaxX,
      camY: 0,
      floorY,
      showCounter: true,
      showStool: true,
      showSpotlight: true,
      time,
    });

    drawCharacter(ctx, {
      x: charBaseX,
      floorY,
      scale: 1,
      pose: 'push_away',
      poseProgress: pushProg,
      xrayAlpha: smoothstep(0.1, 0.65, zoomIn),
      brainProps: {
        // Starts shrunken & slate-dimmed, then expands & brightens back toward original dashed outline!
        frontalShrink: lerp(0.92, 0.1, healed),
        globalShrink: lerp(0.65, 0.06, healed),
        ventricleExpand: lerp(0.75, 0.08, healed),
        dim1: lerp(0.75, 0.0, healed),
        recover1: smoothstep(0.15, 0.75, healed),
        showOriginalOutline: true,
        outlineColor: 'rgba(154, 245, 148, 0.85)',
      },
      showGlass: true,
      time,
    });

    ctx.restore();

    if (zoomIn > 0.35) {
      drawRecoveryTrackerOverlay(ctx, {
        progress: recProg,
        pfcX: 695,
        pfcY: 855,
        alpha: smoothstep(0.35, 0.75, zoomIn),
      });
    }
  }
  // =========================================================================
  // BEAT 10: SHARE CHAT CARD ("one more round?") -> HAND TAPS "FOLLOW" OUTRO
  // =========================================================================
  else {
    // Map chat phase [b10Start..b10Follow] -> [0..0.48], follow tap phase [b10Follow..dur] -> [0.48..1.0]
    let b10Prog = 0;
    if (time < A.b10Follow) {
      b10Prog = lerp(0, 0.48, invLerp(A.b10Start, A.b10Follow, time));
    } else {
      b10Prog = lerp(0.48, 1.0, invLerp(A.b10Follow, A.dur - 0.15, time));
    }

    ctx.save();
    drawBarEnvironment(ctx, {
      camX: 0,
      camY: 0,
      floorY,
      showCounter: true,
      showStool: true,
      showSpotlight: true,
      spotlightAlpha: 0.75,
      time,
    });

    // Character standing healthy at bar (full hair restored, xrayAlpha = 0, matching frame_12!)
    drawCharacter(ctx, {
      x: charBaseX,
      floorY,
      scale: 1,
      pose: 'idle_drink',
      poseProgress: 0.35,
      xrayAlpha: 0,
      showGlass: false,
      time,
    });

    // Soft background blur/dim behind foreground chat & profile cards
    ctx.fillStyle = `rgba(12, 9, 7, ${lerp(0.25, 0.48, smoothstep(0, 0.6, b10Prog))})`;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();

    drawOutroShareAndFollow(ctx, { progress: b10Prog, time });
  }

  drawCinematicVignetteAndWhip(ctx, whipStreak);
}
