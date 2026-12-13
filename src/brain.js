// High-Detail Multi-Layer 2.5D Vector Anatomical Brain & Skull Cutaway
// Pure HTML5 Canvas 2D / Bezier paths — zero 3D primitives.

import { clamp, lerp, lerpColor, hexToRgba, drawRoundedRect } from './math.js';

// Build cerebral cortex silhouette path centered around (0,0), facing right (+X = anterior/frontal)
// Supports frontalShrink (0..1) and globalShrink (0..1) for Beats 7-9 atrophy & recovery.
export function traceCortexPath(ctx, frontalShrink = 0, globalShrink = 0) {
  const gs = 1 - globalShrink * 0.085;
  const fs = frontalShrink; // pulls anterior prefrontal boundary inward

  const frontPullX = fs * 24;
  const frontPullY = fs * 9;

  ctx.beginPath();
  // Start at inferior frontal notch (above orbital roof)
  ctx.moveTo((62 - frontPullX * 0.35) * gs, (44 - frontPullY * 0.3) * gs);

  // Anterior Prefrontal Pole (right side)
  ctx.bezierCurveTo(
    (118 - frontPullX * 0.85) * gs,
    (46 - frontPullY * 0.4) * gs,
    (160 - frontPullX * 1.15) * gs,
    (16 - frontPullY * 0.2) * gs,
    (152 - frontPullX * 1.1) * gs,
    (-28 + frontPullY * 0.45) * gs
  );

  // Superior Frontal Lobe climbing toward vertex
  ctx.bezierCurveTo(
    (144 - frontPullX * 0.95) * gs,
    (-76 + frontPullY * 0.85) * gs,
    (96 - frontPullX * 0.55) * gs,
    (-114 + frontPullY * 0.65) * gs,
    (26 - frontPullX * 0.15) * gs,
    (-120 + globalShrink * 7) * gs
  );

  // Parietal Dome (top)
  ctx.bezierCurveTo(
    -46 * gs,
    (-124 + globalShrink * 8) * gs,
    -112 * gs,
    (-102 + globalShrink * 7) * gs,
    -142 * gs,
    (-56 + globalShrink * 4) * gs
  );

  // Occipital Pole (left/posterior)
  ctx.bezierCurveTo(
    -166 * gs,
    -18 * gs,
    -160 * gs,
    30 * gs,
    -122 * gs,
    46 * gs
  );

  // Tentorial / Cerebellar shelf moving forward into Temporal Lobe
  ctx.bezierCurveTo(
    -84 * gs,
    54 * gs,
    -52 * gs,
    62 * gs,
    -12 * gs,
    66 * gs
  );

  // Inferior Temporal Pole & Sylvian notch back to orbital frontal base
  ctx.bezierCurveTo(
    32 * gs,
    70 * gs,
    68 * gs,
    60 * gs,
    (62 - frontPullX * 0.35) * gs,
    (44 - frontPullY * 0.3) * gs
  );
  ctx.closePath();
}

// Organic sinuous S-curved cortical sulci & gyri folds across Frontal, Parietal, Occipital & Temporal lobes
const SULCI_CURVES = [
  // Central sulcus & precentral/postcentral sinuous gyri folds
  [[-4, -122], [-26, -88], [10, -54], [-18, -16]],
  [[20, -120], [2, -84], [36, -52], [14, -18]],
  [[-32, -120], [-54, -84], [-22, -50], [-46, -14]],
  // Lateral / Sylvian fissure sweeping backward
  [[64, 42], [28, 18], [-16, 22], [-66, 4]],
  // Prefrontal & frontal sinuous vertical/oblique sulci
  [[48, -112], [34, -76], [68, -46], [52, -10]],
  [[76, -100], [60, -66], [96, -38], [78, -2]],
  [[102, -82], [88, -50], [120, -24], [102, 14]],
  [[126, -56], [112, -26], [140, 0], [122, 30]],
  [[142, -26], [130, -4], [148, 14], [132, 34]],
  [[70, 2], [94, 10], [80, 28], [108, 38]],
  [[46, -68], [72, -54], [58, -32], [88, -24]],
  [[94, -60], [118, -48], [108, -28], [138, -18]],
  [[58, 16], [78, 26], [64, 42], [90, 42]],
  // Parietal & Occipital winding S-folds
  [[-60, -112], [-84, -78], [-52, -46], [-78, -14]],
  [[-88, -98], [-114, -66], [-82, -34], [-108, -2]],
  [[-114, -78], [-138, -46], [-108, -18], [-134, 14]],
  [[-138, -48], [-156, -18], [-128, 8], [-146, 32]],
  [[-80, -58], [-54, -44], [-72, -22], [-48, -10]],
  [[-112, -36], [-88, -22], [-106, 4], [-82, 24]],
  [[-134, 14], [-106, 22], [-120, 40], [-90, 46]],
  // Temporal superior & inferior sinuous sulci
  [[-78, 26], [-42, 38], [-6, 30], [34, 44]],
  [[-60, 44], [-24, 56], [12, 46], [50, 52]],
  [[14, 26], [30, 42], [14, 56], [38, 62]],
  [[-28, 28], [-14, 46], [-32, 58], [-12, 64]],
  // Secondary cortical micro-branches
  [[6, -98], [26, -86], [8, -68], [28, -56]],
  [[-20, -94], [-4, -78], [-24, -62], [-8, -46]],
  [[-52, -86], [-34, -72], [-54, -56], [-38, -40]],
  [[-102, -58], [-82, -46], [-98, -28], [-80, -16]],
];

// Cranial cutaway rim path around brain (kept cleanly above eyebrow & orbital socket!)
export function traceSkullCutawayPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(164, 40);
  // Forehead climbing up
  ctx.bezierCurveTo(176, -4, 164, -70, 114, -114);
  // Top cranial vault
  ctx.bezierCurveTo(54, -154, -64, -154, -128, -114);
  // Back of skull (occiput)
  ctx.bezierCurveTo(-188, -76, -196, 18, -172, 82);
  // Base of occiput curving toward neck/ear
  ctx.bezierCurveTo(-150, 136, -76, 156, -20, 140);
  // Cranial floor stepping cleanly UP above orbital brow ridge so eye & eyebrow stay 100% clear!
  ctx.bezierCurveTo(18, 128, 36, 62, 68, 46);
  ctx.bezierCurveTo(98, 34, 136, 40, 164, 40);
  ctx.closePath();
}

export function drawSkullCutawayVault(ctx, alpha = 1) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;

  // Outer cranial bone shadow & rim
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 18;
  traceSkullCutawayPath(ctx);
  ctx.fillStyle = '#220c09';
  ctx.fill();
  ctx.restore();

  // Subtle internal cranial ridge glow
  traceSkullCutawayPath(ctx);
  const vaultGrad = ctx.createRadialGradient(-10, -10, 30, -10, 10, 195);
  vaultGrad.addColorStop(0, '#361611');
  vaultGrad.addColorStop(0.7, '#220c09');
  vaultGrad.addColorStop(1, '#150705');
  ctx.fillStyle = vaultGrad;
  ctx.fill();

  // Multi-layered anatomical skull wall (outer brown border -> ivory cortical bone -> rose diploe -> inner ivory)
  traceSkullCutawayPath(ctx);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.strokeStyle = '#6f4e40';
  ctx.lineWidth = 22;
  ctx.stroke();

  ctx.strokeStyle = '#f3dfd3';
  ctx.lineWidth = 15;
  ctx.stroke();

  ctx.strokeStyle = '#cfa998';
  ctx.lineWidth = 6.5;
  ctx.stroke();

  ctx.strokeStyle = '#faece3';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.restore();
}

export function drawAnatomicalBrain(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    showSkull = true,
    skullAlpha = 1,
    showSubcortical = true,
    // Active gold highlights (0..1)
    highlight1 = 0, // Prefrontal Cortex
    highlight2 = 0, // Cerebellum
    highlight3 = 0, // Hippocampus
    highlight4 = 0, // Brainstem
    // Offline slate-blue dimming states (0..1)
    dim1 = 0,
    dim2 = 0,
    dim3 = 0,
    dim4 = 0,
    // Recovery emerald/gold glow on Prefrontal Cortex (Beat 9)
    recover1 = 0,
    // Atrophy / ventricle expansion (Beats 7, 8, 9)
    frontalShrink = 0,
    globalShrink = 0,
    ventricleExpand = 0,
    showOriginalOutline = false,
    outlineColor = 'rgba(246, 196, 83, 0.78)',
    // CSF fluid fill inside skull gap when brain shrinks
    csfFill = 0,
    time = 0,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (showSkull) {
    drawSkullCutawayVault(ctx, skullAlpha);
  }

  // Optional CSF fluid halo in the empty gap when cortex shrinks (Beat 7)
  if (csfFill > 0.01) {
    ctx.save();
    traceCortexPath(ctx, 0, 0);
    const csfGrad = ctx.createLinearGradient(20, -120, 165, 50);
    csfGrad.addColorStop(0, hexToRgba('#4da3ef', 0.14 * csfFill));
    csfGrad.addColorStop(1, hexToRgba('#7cc4ff', 0.34 * csfFill));
    ctx.fillStyle = csfGrad;
    ctx.fill();
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 1. BRAINSTEM (Region 4) — drawn behind temporal lobe base
  // -------------------------------------------------------------------------
  ctx.save();
  const bsShrink = 1 - globalShrink * 0.05;
  ctx.scale(bsShrink, bsShrink);
  ctx.beginPath();
  ctx.moveTo(-28, 44);
  ctx.bezierCurveTo(-24, 82, -16, 118, -6, 138);
  ctx.bezierCurveTo(2, 150, 22, 146, 26, 130);
  ctx.bezierCurveTo(28, 108, 18, 74, 14, 44);
  ctx.closePath();

  const bsTopColor = lerpColor('#e8b288', '#344966', dim4);
  const bsBotColor = lerpColor('#b47555', '#1e2c40', dim4);
  const bsGrad = ctx.createLinearGradient(-26, 50, 26, 142);
  bsGrad.addColorStop(0, bsTopColor);
  bsGrad.addColorStop(0.55, lerpColor('#d79972', '#293b54', dim4));
  bsGrad.addColorStop(1, bsBotColor);
  ctx.fillStyle = bsGrad;
  ctx.fill();

  ctx.strokeStyle = lerpColor('#6b3f33', '#162131', dim4);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Brainstem highlight streaks
  ctx.strokeStyle = hexToRgba('#fff3e4', lerp(0.55, 0.14, dim4));
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, 62);
  ctx.lineTo(10, 78);
  ctx.moveTo(12, 98);
  ctx.lineTo(14, 114);
  ctx.stroke();

  if (highlight4 > 0.01) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 7);
    ctx.save();
    ctx.shadowColor = '#f6c453';
    ctx.shadowBlur = 22 * highlight4;
    ctx.fillStyle = hexToRgba('#f6c453', 0.46 * highlight4 * pulse);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#ffe299', 0.9 * highlight4);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // -------------------------------------------------------------------------
  // 2. STRIATED CEREBELLUM (Region 2) — tucked under occipital lobe
  // -------------------------------------------------------------------------
  ctx.save();
  const cbShrink = 1 - globalShrink * 0.06;
  ctx.scale(cbShrink, cbShrink);
  ctx.beginPath();
  ctx.moveTo(-132, 34);
  ctx.bezierCurveTo(-142, 58, -118, 92, -80, 96);
  ctx.bezierCurveTo(-48, 98, -22, 82, -18, 58);
  ctx.bezierCurveTo(-46, 52, -94, 44, -132, 34);
  ctx.closePath();

  const cbGrad = ctx.createRadialGradient(-82, 66, 8, -80, 68, 66);
  cbGrad.addColorStop(0, lerpColor('#f2c59b', '#415878', dim2));
  cbGrad.addColorStop(0.65, lerpColor('#d3946e', '#2b3d57', dim2));
  cbGrad.addColorStop(1, lerpColor('#a3664d', '#1c293c', dim2));
  ctx.fillStyle = cbGrad;
  ctx.fill();

  ctx.strokeStyle = lerpColor('#683c30', '#162233', dim2);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Curved horizontal cerebellar folia striations
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const offY = 46 + i * 10;
    ctx.beginPath();
    ctx.moveTo(-138, offY - 8);
    ctx.quadraticCurveTo(-80, offY + 14, -16, offY - 2);
    ctx.strokeStyle = lerpColor('#7b4839', '#182538', dim2);
    ctx.lineWidth = 2.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-128, offY - 6);
    ctx.quadraticCurveTo(-80, offY + 15, -26, offY);
    ctx.strokeStyle = hexToRgba('#fff1df', lerp(0.32, 0.08, dim2));
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();

  if (highlight2 > 0.01) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 7 + 1);
    ctx.save();
    ctx.shadowColor = '#f6c453';
    ctx.shadowBlur = 22 * highlight2;
    ctx.fillStyle = hexToRgba('#f6c453', 0.44 * highlight2 * pulse);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#ffe299', 0.88 * highlight2);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // -------------------------------------------------------------------------
  // 3. CEREBRAL CORTEX (Frontal, Parietal, Occipital, Temporal Lobes + Sulci)
  // -------------------------------------------------------------------------
  ctx.save();
  traceCortexPath(ctx, frontalShrink, globalShrink);

  // Soft drop shadow inside cranial cavity
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  const cortexGrad = ctx.createRadialGradient(-15, -38, 18, -10, -10, 178);
  cortexGrad.addColorStop(0, '#f0c5b0');
  cortexGrad.addColorStop(0.58, '#dca08a');
  cortexGrad.addColorStop(1, '#b06f5e');
  ctx.fillStyle = cortexGrad;
  ctx.fill();
  ctx.restore();

  // Clip all internal lobe shading, prefrontal dimming/glow, and sulci folds cleanly to cortex
  ctx.save();
  traceCortexPath(ctx, frontalShrink, globalShrink);
  ctx.clip();

  // Subtle anatomical lobe tonal washes (Occipital, Parietal, Temporal, Frontal)
  const occWash = ctx.createRadialGradient(-125, -18, 8, -125, -18, 76);
  occWash.addColorStop(0, 'rgba(182, 108, 92, 0.28)');
  occWash.addColorStop(1, 'rgba(182, 108, 92, 0)');
  ctx.fillStyle = occWash;
  ctx.fillRect(-180, -140, 360, 230);

  const tempWash = ctx.createLinearGradient(0, 12, 0, 75);
  tempWash.addColorStop(0, 'rgba(120, 62, 52, 0)');
  tempWash.addColorStop(1, 'rgba(105, 52, 44, 0.34)');
  ctx.fillStyle = tempWash;
  ctx.fillRect(-180, 10, 360, 80);

  // Warm anterior Prefrontal base tint (matches reference golden-peach frontal pole)
  const pfcCenterX = 104 - frontalShrink * 18;
  const pfcCenterY = -18;
  const pfcBaseGrad = ctx.createRadialGradient(pfcCenterX, pfcCenterY, 10, pfcCenterX, pfcCenterY, 82);
  pfcBaseGrad.addColorStop(0, 'rgba(246, 189, 106, 0.45)');
  pfcBaseGrad.addColorStop(0.7, 'rgba(246, 189, 106, 0.16)');
  pfcBaseGrad.addColorStop(1, 'rgba(246, 189, 106, 0)');
  ctx.fillStyle = pfcBaseGrad;
  ctx.fillRect(10, -130, 170, 200);

  // Prefrontal Cortex ACTIVE gold glow (Region 1)
  if (highlight1 > 0.01) {
    const pulse = 0.86 + 0.14 * Math.sin(time * 7);
    const hiGrad = ctx.createRadialGradient(pfcCenterX, pfcCenterY, 8, pfcCenterX, pfcCenterY, 86);
    hiGrad.addColorStop(0, hexToRgba('#ffe082', 0.82 * highlight1 * pulse));
    hiGrad.addColorStop(0.55, hexToRgba('#f6c453', 0.52 * highlight1 * pulse));
    hiGrad.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = hiGrad;
    ctx.fillRect(0, -135, 180, 210);
  }

  // Prefrontal Cortex OFFLINE slate-blue dimming (dim1: 0 -> 1, matches frame_03..frame_06)
  if (dim1 > 0.01) {
    const dimGrad = ctx.createRadialGradient(pfcCenterX + 8, pfcCenterY, 14, pfcCenterX - 6, pfcCenterY, 88);
    dimGrad.addColorStop(0, hexToRgba('#1b2a3f', 0.92 * dim1));
    dimGrad.addColorStop(0.62, hexToRgba('#293e5c', 0.82 * dim1));
    dimGrad.addColorStop(1, hexToRgba('#293e5c', 0));
    ctx.fillStyle = dimGrad;
    ctx.fillRect(0, -135, 185, 210);
  }

  // Prefrontal Cortex RECOVERY glow (Beat 9 — WON BACK)
  if (recover1 > 0.01) {
    const recGrad = ctx.createRadialGradient(pfcCenterX, pfcCenterY, 8, pfcCenterX, pfcCenterY, 88);
    recGrad.addColorStop(0, hexToRgba('#9ef09e', 0.56 * recover1));
    recGrad.addColorStop(0.55, hexToRgba('#f6c453', 0.42 * recover1));
    recGrad.addColorStop(1, 'rgba(158, 240, 158, 0)');
    ctx.fillStyle = recGrad;
    ctx.fillRect(0, -135, 185, 210);
  }

  // Detailed Cortical Sulci & Gyri Fold Lines
  const gs = 1 - globalShrink * 0.085;
  ctx.save();
  ctx.scale(gs, gs);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const curve of SULCI_CURVES) {
    const [p0, p1, p2, p3] = curve.map(([cx, cy]) => {
      // Compress anterior sulci smoothly when frontal lobe shrinks
      const frontWeight = clamp((cx - 35) / 120, 0, 1);
      return [cx - frontWeight * frontalShrink * 22, cy];
    });

    // Gyri highlight ridge
    ctx.beginPath();
    ctx.moveTo(p0[0] + 1.5, p0[1] + 1.2);
    ctx.bezierCurveTo(p1[0] + 1.5, p1[1] + 1.2, p2[0] + 1.5, p2[1] + 1.2, p3[0] + 1.5, p3[1] + 1.2);
    ctx.strokeStyle = 'rgba(255, 238, 226, 0.28)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Deep sulcal groove
    const avgX = (p0[0] + p3[0]) * 0.5;
    const inFront = clamp((avgX - 48) / 55, 0, 1) * dim1;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
    ctx.strokeStyle = lerpColor('#5c342e', '#121d2d', inFront);
    ctx.lineWidth = 3.1;
    ctx.stroke();
  }
  ctx.restore();

  // Specular rim sheen along superior parietal/frontal dome
  const rimGrad = ctx.createLinearGradient(0, -124, 0, -68);
  rimGrad.addColorStop(0, 'rgba(255, 245, 236, 0.34)');
  rimGrad.addColorStop(1, 'rgba(255, 245, 236, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(-160, -126, 320, 58);

  ctx.restore(); // end cortex clip

  // Crisp outer cortex contour stroke
  traceCortexPath(ctx, frontalShrink, globalShrink);
  ctx.strokeStyle = '#6b3e35';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // -------------------------------------------------------------------------
  // 4. MEDIAL SUBCORTICAL CUTAWAY (Thalamus, C-Shaped Ventricle, Hippocampus)
  // -------------------------------------------------------------------------
  if (showSubcortical) {
    ctx.save();
    const subScale = 1 - globalShrink * 0.05;
    ctx.scale(subScale, subScale);

    // Rounded translucent subcortical window (matches frame_01, frame_05, frame_08)
    ctx.beginPath();
    ctx.moveTo(-64, -18);
    ctx.bezierCurveTo(-68, -48, -22, -56, 20, -52);
    ctx.bezierCurveTo(58, -48, 68, -20, 64, 14);
    ctx.bezierCurveTo(60, 44, 24, 52, -16, 48);
    ctx.bezierCurveTo(-56, 44, -68, 18, -64, -18);
    ctx.closePath();

    ctx.save();
    ctx.shadowColor = 'rgba(42, 18, 14, 0.38)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    const winGrad = ctx.createRadialGradient(-4, -4, 8, 0, 0, 74);
    winGrad.addColorStop(0, '#f3d4c3');
    winGrad.addColorStop(0.7, '#d9ad99');
    winGrad.addColorStop(1, '#b68371');
    ctx.fillStyle = winGrad;
    ctx.fill();
    ctx.restore();

    // Subtle horizontal white-matter striations inside subcortical window
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(130, 86, 72, 0.22)';
    ctx.lineWidth = 1.2;
    for (let wy = -40; wy <= 40; wy += 9) {
      ctx.beginPath();
      ctx.moveTo(-68, wy);
      ctx.lineTo(68, wy);
      ctx.stroke();
    }

    // Ovoid Thalamus
    ctx.beginPath();
    ctx.ellipse(16, -4, 23, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(166, 118, 102, 0.55)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(16, -4, 13, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 185, 168, 0.45)';
    ctx.fill();

    // C-Shaped Lateral Ventricle (expands visibly with blue CSF fluid when ventricleExpand > 0!)
    const vThick = lerp(8.5, 18.5, clamp(ventricleExpand, 0, 1));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(50, -16);
    ctx.bezierCurveTo(36, -38, -22, -38, -42, -16);
    ctx.bezierCurveTo(-54, -2, -46, 16, -8, 22);
    ctx.lineCap = 'round';
    ctx.strokeStyle = lerpColor('#8bc8fa', '#4aa7f5', clamp(ventricleExpand, 0, 1));
    ctx.lineWidth = vThick;
    ctx.shadowColor = 'rgba(84, 176, 255, 0.55)';
    ctx.shadowBlur = 8 + ventricleExpand * 10;
    ctx.stroke();

    // Bright fluid core highlight inside C-shaped ventricle
    ctx.strokeStyle = 'rgba(224, 244, 255, 0.65)';
    ctx.lineWidth = vThick * 0.34;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();

    // HIPPOCAMPUS (Region 3) — curved seahorse structure cradling lower horn of ventricle
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-48, 4);
    ctx.bezierCurveTo(-50, 26, -16, 36, 22, 36);
    ctx.bezierCurveTo(38, 36, 46, 30, 48, 24);
    ctx.lineCap = 'round';

    const hipStroke =
      highlight3 > 0.01
        ? lerpColor('#e59d76', '#f6c453', highlight3)
        : lerpColor('#e29a74', '#26374e', dim3);

    if (highlight3 > 0.01) {
      ctx.shadowColor = '#f6c453';
      ctx.shadowBlur = 18 * highlight3;
    }
    ctx.strokeStyle = hipStroke;
    ctx.lineWidth = 11;
    ctx.stroke();

    // Specular ridge along hippocampus
    ctx.shadowBlur = 0;
    ctx.strokeStyle = hexToRgba('#fff3df', lerp(0.55, 0.12, dim3));
    ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore(); // end subcortical clip

    // Subcortical window bevel rim
    ctx.strokeStyle = 'rgba(116, 68, 56, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 5. ORIGINAL HEALTHY OUTLINE (Dashed reference contour for Beats 7, 8, 9)
  // -------------------------------------------------------------------------
  if (showOriginalOutline) {
    ctx.save();
    traceCortexPath(ctx, 0, 0);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 3.2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// Draw numbered sequence badges (1..4) and crisp anatomical leader lines
export function drawBrainSequenceCallouts(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    show1 = 0,
    show2 = 0,
    show3 = 0,
    show4 = 0,
    dim1 = 0,
    dim2 = 0,
    dim3 = 0,
    dim4 = 0,
    activeIndex = 0, // 1..4 pulses golden ring
    showLabels = true,
    showNumbers = true,
  } = opts;

  const items = [
    {
      id: 1,
      vis: show1,
      dim: dim1,
      badgeX: 112,
      badgeY: -12,
      labelX: 38,
      labelY: -140,
      anchorX: 102,
      anchorY: -62,
      label: 'PREFRONTAL CORTEX',
    },
    {
      id: 2,
      vis: show2,
      dim: dim2,
      badgeX: -78,
      badgeY: 68,
      labelX: -125,
      labelY: 132,
      anchorX: -88,
      anchorY: 84,
      label: 'CEREBELLUM',
    },
    {
      id: 3,
      vis: show3,
      dim: dim3,
      badgeX: -8,
      badgeY: 32,
      labelX: -122,
      labelY: -138,
      anchorX: -14,
      anchorY: 22,
      label: 'HIPPOCAMPUS',
    },
    {
      id: 4,
      vis: show4,
      dim: dim4,
      badgeX: 6,
      badgeY: 112,
      labelX: 88,
      labelY: 148,
      anchorX: 14,
      anchorY: 120,
      label: 'BRAINSTEM',
    },
  ];

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  for (const item of items) {
    if (item.vis <= 0.01) continue;
    const alpha = clamp(item.vis, 0, 1);
    const isActive = activeIndex === item.id;

    ctx.save();
    ctx.globalAlpha *= alpha;

    if (showLabels) {
      // Clean leader line from label to region
      ctx.beginPath();
      ctx.moveTo(item.labelX, item.labelY + (item.labelY < 0 ? 10 : -12));
      ctx.lineTo(item.anchorX, item.anchorY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(item.anchorX, item.anchorY, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Crisp uppercase label
      ctx.font = `800 17px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(15, 10, 8, 0.92)';
      ctx.lineWidth = 4.5;
      ctx.strokeText(item.label, item.labelX, item.labelY);
      ctx.fillStyle = item.dim > 0.5 ? '#9fb3cc' : isActive ? '#f6c453' : '#fdf8f0';
      ctx.fillText(item.label, item.labelX, item.labelY);
    }

    if (showNumbers) {
      const r = 21;
      if (isActive) {
        ctx.beginPath();
        ctx.arc(item.badgeX, item.badgeY, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(246, 196, 83, 0.65)';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#f6c453';
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(item.badgeX, item.badgeY, r, 0, Math.PI * 2);
      ctx.fillStyle = item.dim > 0.5 ? '#1f2d40' : '#2a231d';
      ctx.fill();
      ctx.strokeStyle = item.dim > 0.5 ? '#6d87a8' : isActive ? '#f6c453' : '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.font = `900 22px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = item.dim > 0.5 ? '#a9bed8' : '#ffffff';
      ctx.fillText(String(item.id), item.badgeX, item.badgeY + 1);
    }

    ctx.restore();
  }

  ctx.restore();
}
