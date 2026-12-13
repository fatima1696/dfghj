// Sleek 2.5D Vector Illustrated Man with Flush Facial Features & Multi-Joint IK Kinematics
// Warm ochre/amber t-shirt, dark trousers, clean white sneakers, and seamless Skull X-Ray Brain Cutaway.

import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  hash11,
  drawRoundedRect,
  solveTwoBoneIK,
  hexToRgba,
} from './math.js';
import { drawAnatomicalBrain, drawBrainSequenceCallouts } from './brain.js';
import { drawBeerGlass } from './props.js';

// Precomputed deterministic beard stubble points inside jaw/cheek region
const STUBBLE_DOTS = (() => {
  const pts = [];
  for (let i = 0; i < 165; i++) {
    const u = hash11(i * 17.13);
    const v = hash11(i * 31.71);
    const sx = lerp(-12, 86, u);
    const sy = lerp(12, 92, v);
    // Keep strictly inside cheek/jaw/chin contour (flush on face, zero floating dots!)
    const maxRight = sy < 45 ? lerp(64, 72, (sy - 12) / 33) : lerp(72, 82, (sy - 45) / 47);
    const minLeft = lerp(-14, 18, (sy - 12) / 80);
    if (sx >= minLeft && sx <= maxRight) {
      // Exclude lip zone
      if (!(sx > 62 && sy > 36 && sy < 66)) {
        pts.push({
          x: sx,
          y: sy,
          r: 0.65 + hash11(i * 7.9) * 0.72,
          a: 0.14 + hash11(i * 11.3) * 0.2,
        });
      }
    }
  }
  return pts;
})();

function drawLimbCapsule(ctx, x1, y1, x2, y2, r1, r2, fillStyle, strokeStyle = null) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  ctx.beginPath();
  ctx.arc(0, 0, r1, Math.PI * 0.5, Math.PI * 1.5);
  ctx.lineTo(len, -r2);
  ctx.arc(len, 0, r2, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();

  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSneaker(ctx, ankleX, ankleY, footAngle = 0) {
  ctx.save();
  ctx.translate(ankleX, ankleY);
  ctx.rotate(footAngle);

  // Clean white low-top sneaker silhouette facing right (matches frame_03)
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.lineTo(18, -12);
  ctx.bezierCurveTo(46, -2, 86, 12, 102, 24);
  ctx.bezierCurveTo(108, 30, 106, 40, 96, 42);
  ctx.lineTo(-34, 42);
  ctx.bezierCurveTo(-42, 42, -42, 12, -34, -8);
  ctx.closePath();

  const shoeGrad = ctx.createLinearGradient(-38, -12, 104, 42);
  shoeGrad.addColorStop(0, '#dedbd4');
  shoeGrad.addColorStop(0.45, '#f7f5f0');
  shoeGrad.addColorStop(1, '#e4e1da');
  ctx.fillStyle = shoeGrad;
  ctx.fill();
  ctx.strokeStyle = '#bdb8ae';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rubber sole band
  ctx.beginPath();
  ctx.moveTo(-38, 32);
  ctx.lineTo(104, 32);
  ctx.lineTo(102, 42);
  ctx.lineTo(-36, 42);
  ctx.closePath();
  ctx.fillStyle = '#cfcbc2';
  ctx.fill();

  // Lace ticks & side stitch contour
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(18 + i * 11, -6 + i * 3.5);
    ctx.lineTo(25 + i * 11, -13 + i * 3.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFlushCharacterHead(ctx, opts = {}) {
  const {
    headTilt = 0,
    laughAmount = 0, // 0..1 opens mouth & raises brow
    expression = 'neutral', // 'neutral' | 'laugh' | 'dizzy' | 'firm'
    xrayAlpha = 0,
    brainProps = {},
    calloutProps = null,
    time = 0,
  } = opts;

  ctx.save();
  ctx.rotate(headTilt);

  const mouthOpen = clamp(laughAmount, 0, 1);

  // -------------------------------------------------------------------------
  // 1. CONTINUOUS HEAD, FOREHEAD, INTEGRATED NOSE, LIPS, CHIN & NECK SILHOUETTE
  //    (100% flush — zero floating facial parts!)
  // -------------------------------------------------------------------------
  function traceHeadAndNeck() {
    ctx.beginPath();
    // Back base of neck (tucks cleanly inside t-shirt collar with zero seam!)
    ctx.moveTo(-58, 156);
    ctx.bezierCurveTo(-52, 112, -54, 72, -74, 48);
    // Back of cranium (occiput)
    ctx.bezierCurveTo(-116, 12, -118, -74, -76, -112);
    // Crown of head to forehead
    ctx.bezierCurveTo(-34, -146, 46, -142, 74, -96);
    // Forehead down to brow glabella
    ctx.bezierCurveTo(84, -76, 86, -48, 82, -30);
    // Nose bridge projecting smoothly from glabella
    ctx.bezierCurveTo(88, -14, 104, 6, 110, 18);
    // Rounded nose tip & underside return to philtrum
    ctx.bezierCurveTo(114, 26, 106, 33, 92, 33);
    // Philtrum & upper lip
    ctx.bezierCurveTo(93, 39, 98, 43, 96, 48);

    if (mouthOpen > 0.08) {
      // Open laughing mouth cavity integrated into profile contour
      const drop = mouthOpen * 16;
      ctx.lineTo(80, 51 + drop * 0.35);
      ctx.lineTo(95, 55 + drop);
      // Lower lip & chin
      ctx.bezierCurveTo(98, 62 + drop, 90, 68 + drop, 94, 76 + drop * 0.7);
      ctx.bezierCurveTo(100, 88 + drop * 0.5, 92, 100 + drop * 0.3, 68, 102 + drop * 0.2);
    } else {
      // Closed / subtle lip seam & lower lip -> sculpted chin
      ctx.lineTo(89, 51);
      ctx.bezierCurveTo(97, 54, 97, 62, 88, 66);
      ctx.bezierCurveTo(96, 76, 98, 92, 80, 98);
      ctx.bezierCurveTo(64, 103, 42, 98, 22, 96);
    }

    // Under-chin throat curve down into t-shirt collar
    ctx.bezierCurveTo(18, 102, 18, 126, 26, 160);
    ctx.closePath();
  }

  traceHeadAndNeck();
  const skinGrad = ctx.createRadialGradient(26, -8, 16, 10, 15, 165);
  skinGrad.addColorStop(0, '#f4c5a8');
  skinGrad.addColorStop(0.62, '#e3ac8c');
  skinGrad.addColorStop(1, '#bd8364');
  ctx.fillStyle = skinGrad;
  ctx.fill();

  // Clip internal facial shading, stubble, eye, brow, mouth, hair inside head contour
  ctx.save();
  traceHeadAndNeck();
  ctx.clip();

  // Soft cheek warmth & jaw/neck shadow
  const cheekGlow = ctx.createRadialGradient(54, 24, 4, 54, 24, 42);
  cheekGlow.addColorStop(0, 'rgba(226, 128, 108, 0.28)');
  cheekGlow.addColorStop(1, 'rgba(226, 128, 108, 0)');
  ctx.fillStyle = cheekGlow;
  ctx.fillRect(10, -20, 90, 90);

  // Under-jaw shadow on neck
  ctx.beginPath();
  ctx.moveTo(-20, 84);
  ctx.quadraticCurveTo(22, 104, 68, 96);
  ctx.lineTo(32, 140);
  ctx.lineTo(-28, 140);
  ctx.closePath();
  ctx.fillStyle = 'rgba(138, 84, 58, 0.34)';
  ctx.fill();

  // Open laughing inner mouth tongue/teeth detail when laughing
  if (mouthOpen > 0.08) {
    const drop = mouthOpen * 16;
    ctx.beginPath();
    ctx.moveTo(96, 48);
    ctx.lineTo(74, 50 + drop * 0.35);
    ctx.quadraticCurveTo(72, 56 + drop * 0.8, 95, 56 + drop);
    ctx.closePath();
    ctx.fillStyle = '#4d1b18';
    ctx.fill();

    // Upper teeth hint
    ctx.fillStyle = '#fff9f2';
    ctx.fillRect(80, 47, 16, 4.5);
  }

  // Stippled 5-o'clock beard stubble (flush along jaw, chin, and lower cheek — frame_01!)
  for (const d of STUBBLE_DOTS) {
    const dy = d.y + (d.y > 54 ? mouthOpen * 7 : 0);
    ctx.beginPath();
    ctx.arc(d.x, dy, d.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(88, 62, 46, ${d.a})`;
    ctx.fill();
  }

  // Flush Lips & Nasolabial Smile Crease
  ctx.strokeStyle = 'rgba(146, 82, 66, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  // Nostril wing curve
  ctx.beginPath();
  ctx.arc(86, 23, 6.5, Math.PI * 0.65, Math.PI * 1.75);
  ctx.stroke();

  // Nasolabial crease
  ctx.beginPath();
  ctx.moveTo(80, 32);
  ctx.quadraticCurveTo(73, 44, 75, 56 + mouthOpen * 6);
  ctx.strokeStyle = 'rgba(154, 96, 76, 0.48)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Upper & lower lip blush
  ctx.fillStyle = 'rgba(196, 114, 102, 0.55)';
  ctx.beginPath();
  ctx.ellipse(89, 47, 8, 3.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(88, 56 + mouthOpen * 12, 7.5, 3.8, 0.1, 0, Math.PI * 2);
  ctx.fill();

  if (mouthOpen <= 0.08) {
    ctx.beginPath();
    ctx.moveTo(76, 51);
    ctx.quadraticCurveTo(84, expression === 'firm' ? 51 : 52.5, 92, 51);
    ctx.strokeStyle = '#7c4338';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // -------------------------------------------------------------------------
  // 2. FLUSH EYE, EYELIDS, CROW'S FEET & EXPRESSIVE BROW
  // -------------------------------------------------------------------------
  const eyeX = 56;
  const eyeY = -14;
  const squint = expression === 'laugh' ? 0.32 : expression === 'dizzy' ? 0.22 : 0;

  // Almond sclera
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(eyeX - 16, eyeY + 1);
  ctx.quadraticCurveTo(eyeX + 1, eyeY - 12 * (1 - squint), eyeX + 15, eyeY + 1);
  ctx.quadraticCurveTo(eyeX + 1, eyeY + 9 * (1 - squint * 0.6), eyeX - 16, eyeY + 1);
  ctx.closePath();
  ctx.fillStyle = '#fcfaf7';
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Iris & pupil looking forward (or swaying slightly when dizzy)
  const gazeX = expression === 'dizzy' ? Math.sin(time * 5) * 2.5 : 3.5;
  ctx.beginPath();
  ctx.arc(eyeX + gazeX, eyeY, 6.8, 0, Math.PI * 2);
  ctx.fillStyle = '#3b2116';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(eyeX + gazeX + 1, eyeY, 3.3, 0, Math.PI * 2);
  ctx.fillStyle = '#120a07';
  ctx.fill();

  // White specular catchlight
  ctx.beginPath();
  ctx.arc(eyeX + gazeX - 1.8, eyeY - 2.2, 1.9, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Crisp upper lash line
  ctx.beginPath();
  ctx.moveTo(eyeX - 17, eyeY + 1);
  ctx.quadraticCurveTo(eyeX + 1, eyeY - 12 * (1 - squint), eyeX + 16, eyeY + 1.5);
  ctx.strokeStyle = '#24140e';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Subtle lower lid & outer crow's feet lines (matches frame_01!)
  ctx.strokeStyle = 'rgba(142, 92, 72, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(eyeX - 12, eyeY + 8);
  ctx.quadraticCurveTo(eyeX + 2, eyeY + 12, eyeX + 12, eyeY + 7);
  ctx.moveTo(eyeX - 18, eyeY);
  ctx.lineTo(eyeX - 28, eyeY - 5);
  ctx.moveTo(eyeX - 18, eyeY + 3);
  ctx.lineTo(eyeX - 27, eyeY + 8);
  ctx.stroke();
  ctx.restore();

  // Expressive thin tapered eyebrow
  const browLift = expression === 'laugh' ? -4 : expression === 'firm' ? 2.5 : 0;
  const browTilt = expression === 'firm' ? 3.5 : expression === 'dizzy' ? -3 : 0;
  ctx.beginPath();
  ctx.moveTo(eyeX - 19, eyeY - 16 + browLift - browTilt * 0.4);
  ctx.quadraticCurveTo(
    eyeX + 2,
    eyeY - 24 + browLift,
    eyeX + 19,
    eyeY - 16 + browLift + browTilt
  );
  ctx.strokeStyle = '#36231a';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  // -------------------------------------------------------------------------
  // 3. TAPERED HAIR & SCULPTED EAR (Visible when xrayAlpha < 1, e.g. frame_12)
  // -------------------------------------------------------------------------
  if (xrayAlpha < 0.99) {
    ctx.save();
    ctx.globalAlpha *= 1 - xrayAlpha;

    // Tapered dark warm-brown/charcoal haircut with subtle silver-warm highlights
    ctx.beginPath();
    ctx.moveTo(-72, 48);
    ctx.bezierCurveTo(-120, 10, -122, -80, -76, -118);
    ctx.bezierCurveTo(-30, -150, 52, -146, 78, -98);
    ctx.bezierCurveTo(64, -98, 44, -92, 34, -74);
    ctx.bezierCurveTo(22, -52, 16, -24, 10, -6);
    ctx.bezierCurveTo(4, -22, -12, -26, -24, -12);
    ctx.bezierCurveTo(-34, 2, -26, 26, -34, 38);
    ctx.closePath();

    const hairGrad = ctx.createLinearGradient(-95, -135, 65, 35);
    hairGrad.addColorStop(0, '#2a211c');
    hairGrad.addColorStop(0.55, '#473930');
    hairGrad.addColorStop(1, '#241c17');
    ctx.fillStyle = hairGrad;
    ctx.fill();

    // Subtle hair strand highlights
    ctx.strokeStyle = 'rgba(186, 168, 152, 0.28)';
    ctx.lineWidth = 2;
    for (let h = 0; h < 6; h++) {
      ctx.beginPath();
      ctx.moveTo(-78 + h * 16, -98 + h * 3);
      ctx.quadraticCurveTo(-48 + h * 18, -116 + h * 4, -14 + h * 16, -96 + h * 5);
      ctx.stroke();
    }

    // Sculpted ear
    ctx.beginPath();
    ctx.ellipse(-18, 6, 15, 24, -0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#dfb597';
    ctx.fill();
    ctx.strokeStyle = 'rgba(136, 82, 62, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-18, 6, 8, Math.PI * 0.6, Math.PI * 1.8);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore(); // end head clip

  // Clean subtle outer profile contour stroke
  traceHeadAndNeck();
  ctx.strokeStyle = 'rgba(110, 66, 48, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // -------------------------------------------------------------------------
  // 4. SEAMLESS SKULL CUTAWAY & MULTI-LAYER ANATOMICAL BRAIN (xrayAlpha 0..1)
  //    Positioned at y = -66 so cranial floor stays cleanly above eyebrow & eye!
  // -------------------------------------------------------------------------
  if (xrayAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= clamp(xrayAlpha, 0, 1);
    drawAnatomicalBrain(ctx, {
      x: -16,
      y: -66,
      scale: 0.62,
      showSkull: true,
      time,
      ...brainProps,
    });
    if (calloutProps) {
      drawBrainSequenceCallouts(ctx, {
        x: -16,
        y: -66,
        scale: 0.62,
        ...calloutProps,
      });
    }
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// MAIN 2.5D CHARACTER RIG RENDERER
// ---------------------------------------------------------------------------
export function drawCharacter(ctx, opts = {}) {
  const {
    x = 345, // hip/feet horizontal anchor in world coordinates
    floorY = 1660,
    scale = 1,
    pose = 'idle_drink', // 'idle_drink' | 'laugh_order' | 'stumble_walk' | 'xray_standing' | 'push_away'
    poseProgress = 0,
    xrayAlpha = 0,
    brainProps = {},
    calloutProps = null,
    showGlass = true,
    glassOffsetX = 0, // used in push_away when glass slides away across bar counter
    time = 0,
  } = opts;

  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(scale, scale);

  // Natural breathing idle oscillation (hipY = -528 gives upright straight standing posture!)
  const breath = Math.sin(time * 2.4);
  let hipX = 0;
  let hipY = -528 + breath * 2.5;
  let torsoTilt = 0.015 + breath * 0.005;
  let headTilt = -0.02 + breath * 0.008;
  let laughAmount = 0;
  let expression = 'neutral';

  // Default standing foot anchors
  let backAnkleX = -18;
  let backAnkleY = -42;
  let backFootTilt = 0;
  let frontAnkleX = 18;
  let frontAnkleY = -42;
  let frontFootTilt = 0;

  // Default arm wrist targets (back arm tucked cleanly behind hip)
  let backWristX = -32;
  let backWristY = -45;
  let frontWristX = 228;
  let frontWristY = -255 + breath * 5;

  // -------------------------------------------------------------------------
  // POSE KINEMATICS SOLVER
  // -------------------------------------------------------------------------
  if (pose === 'idle_drink') {
    // Beat 1: Raises foaming beer glass smoothly under spotlight cone
    const raise = smoothstep(0.0, 0.75, poseProgress);
    frontWristX = lerp(198, 244, raise);
    frontWristY = lerp(-215, -295, raise) + breath * 4;
    headTilt = lerp(0.01, -0.03, raise);
  } else if (pose === 'laugh_order') {
    // Beat 2: Laughing louder, head tilted back, rhythmic laugh bounce + lifting glass for another order
    expression = 'laugh';
    const laughCycle = 0.5 + 0.5 * Math.sin(time * 11.5);
    laughAmount = 0.45 + 0.55 * laughCycle;
    const orderRaise = smoothstep(0.52, 0.85, poseProgress);
    hipY += Math.sin(time * 11.5) * 4;
    torsoTilt = -0.045 - laughCycle * 0.03;
    headTilt = -0.12 - laughCycle * 0.05;
    frontWristX = lerp(236, 272, orderRaise);
    frontWristY = lerp(-270, -375, orderRaise) - laughCycle * 10;
    backWristX = -56;
    backWristY = -92;
  } else if (pose === 'stumble_walk') {
    // Beat 3: Stumbling balance walk across bar floor like crossing a pitching boat!
    expression = 'dizzy';
    const w = time * 4.4;
    const sway = Math.sin(w * 0.85);
    const stride = Math.sin(w);
    const liftFront = Math.max(0, Math.cos(w));
    const liftBack = Math.max(0, -Math.cos(w));

    // Pitching boat-like torso & knee bend stumble
    hipX = sway * 24;
    hipY = -468 + Math.abs(stride) * 26; // bent stumbling knees lower center of gravity!
    torsoTilt = 0.14 + sway * 0.15;
    headTilt = -0.06 + sway * 0.12;

    // Wide stumbling stride with tilted off-balance sneakers
    frontAnkleX = 76 + stride * 84;
    frontAnkleY = -44 - liftFront * 46;
    frontFootTilt = -0.16 + stride * 0.24;

    backAnkleX = -78 - stride * 84;
    backAnkleY = -44 - liftBack * 42;
    backFootTilt = 0.18 - stride * 0.22;

    // Both arms held out wide for balance like crossing a moving boat!
    backWristX = -195 - sway * 28;
    backWristY = -295 + Math.cos(w * 1.2) * 34;

    frontWristX = 235 + sway * 26;
    frontWristY = -315 - Math.sin(w * 1.2) * 36;
  } else if (pose === 'xray_standing') {
    // Beat 5: Calm standing medical X-ray pose with glass lowered slightly
    frontWristX = 148;
    frontWristY = -125;
    torsoTilt = 0.01;
    headTilt = 0;
  } else if (pose === 'push_away') {
    // Beat 9: Character firmly pushes the foaming beer glass away across the bar counter!
    expression = 'firm';
    const push = smoothstep(0.08, 0.58, poseProgress);
    const settle = smoothstep(0.62, 0.92, poseProgress);
    torsoTilt = lerp(0.03, 0.07, push) * (1 - settle * 0.5);
    headTilt = lerp(0.02, -0.02, settle);
    frontWristX = lerp(195, 292, push) - settle * 48;
    frontWristY = -245;
  }

  // Floor contact shadow spanning beneath sneakers
  const shadowCenterX = (frontAnkleX + backAnkleX) * 0.5 + 28;
  const shadowW = Math.max(155, Math.abs(frontAnkleX - backAnkleX) * 0.72 + 125);
  ctx.beginPath();
  ctx.ellipse(shadowCenterX, 2, shadowW, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fill();

  // Compute shoulder & neck world positions from hip + torsoTilt
  const torsoLen = 285;
  const sinT = Math.sin(torsoTilt);
  const cosT = Math.cos(torsoTilt);
  const shoulderX = hipX + sinT * (torsoLen - 28);
  const shoulderY = hipY - cosT * (torsoLen - 28);
  const neckBaseX = hipX + sinT * (torsoLen + 26);
  const neckBaseY = hipY - cosT * (torsoLen + 26);

  // -------------------------------------------------------------------------
  // 1. BACK ARM (Only swings out from behind torso during Beat 3 stumbling balance walk!)
  // -------------------------------------------------------------------------
  if (pose === 'stumble_walk') {
    const backArmIK = solveTwoBoneIK(
      shoulderX - 18,
      shoulderY + 12,
      hipX + backWristX,
      hipY + backWristY,
      145,
      142,
      true
    );
    drawLimbCapsule(
      ctx,
      backArmIK.midX,
      backArmIK.midY,
      backArmIK.endX,
      backArmIK.endY,
      20,
      15,
      '#b88062'
    );
    ctx.beginPath();
    ctx.ellipse(backArmIK.endX, backArmIK.endY, 22, 16, backArmIK.angle2, 0, Math.PI * 2);
    ctx.fillStyle = '#b88062';
    ctx.fill();
    drawLimbCapsule(
      ctx,
      shoulderX - 18,
      shoulderY + 12,
      backArmIK.midX,
      backArmIK.midY,
      30,
      25,
      '#8e671c'
    );
  }

  // -------------------------------------------------------------------------
  // 2. BACK LEG & FRONT LEG (2-Bone IK — flip = true bends human knees FORWARD!)
  // -------------------------------------------------------------------------
  const thighLen = 250;
  const shinLen = 246;

  // Back leg
  const backLegIK = solveTwoBoneIK(hipX - 16, hipY + 10, backAnkleX, backAnkleY, thighLen, shinLen, true);
  drawSneaker(ctx, backAnkleX, backAnkleY, backFootTilt);
  drawLimbCapsule(ctx, hipX - 16, hipY + 10, backLegIK.midX, backLegIK.midY, 48, 38, '#131316');
  drawLimbCapsule(ctx, backLegIK.midX, backLegIK.midY, backAnkleX, backAnkleY, 37, 26, '#0d0d10');

  // Front leg
  const frontLegIK = solveTwoBoneIK(hipX + 10, hipY + 10, frontAnkleX, frontAnkleY, thighLen, shinLen, true);
  drawSneaker(ctx, frontAnkleX, frontAnkleY, frontFootTilt);

  const pantGrad = ctx.createLinearGradient(hipX - 40, hipY, frontAnkleX + 30, frontAnkleY);
  pantGrad.addColorStop(0, '#1a1a1f');
  pantGrad.addColorStop(0.5, '#2b2b32');
  pantGrad.addColorStop(1, '#141418');
  drawLimbCapsule(ctx, hipX + 10, hipY + 10, frontLegIK.midX, frontLegIK.midY, 54, 42, pantGrad);
  drawLimbCapsule(ctx, frontLegIK.midX, frontLegIK.midY, frontAnkleX, frontAnkleY, 41, 28, '#17171c');

  // Subtle knee shading oval matching reference style (frame_03)
  ctx.beginPath();
  ctx.ellipse(frontLegIK.midX + 2, frontLegIK.midY + 24, 34, 62, 0.04, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 10, 13, 0.55)';
  ctx.fill();

  // -------------------------------------------------------------------------
  // 3. FLUSH HEAD & BRAIN CUTAWAY + TORSO (T-shirt overlaps lower neck cleanly!)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.translate(neckBaseX - 6, neckBaseY - 122);
  drawFlushCharacterHead(ctx, {
    headTilt: torsoTilt * 0.4 + headTilt,
    laughAmount,
    expression,
    xrayAlpha,
    brainProps,
    calloutProps,
    time,
  });
  ctx.restore();

  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(torsoTilt);

  // Warm ochre/amber t-shirt silhouette
  ctx.beginPath();
  ctx.moveTo(-64, 24);
  ctx.bezierCurveTo(-78, -85, -86, -210, -54, -278);
  ctx.bezierCurveTo(-24, -308, 36, -306, 58, -274);
  ctx.bezierCurveTo(82, -206, 86, -86, 92, 26);
  ctx.bezierCurveTo(48, 38, -24, 34, -64, 24);
  ctx.closePath();

  const shirtGrad = ctx.createLinearGradient(-78, -295, 88, 28);
  shirtGrad.addColorStop(0, '#8d661b');
  shirtGrad.addColorStop(0.45, '#cfa03c');
  shirtGrad.addColorStop(0.85, '#e8be59');
  shirtGrad.addColorStop(1, '#c59534');
  ctx.fillStyle = shirtGrad;
  ctx.fill();

  // Crewneck collar rib trim
  ctx.beginPath();
  ctx.moveTo(-34, -288);
  ctx.quadraticCurveTo(8, -268, 44, -284);
  ctx.strokeStyle = '#7e5a16';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();

  // Hip trouser waistband overlap (clean tuck/drape)
  ctx.beginPath();
  ctx.ellipse(hipX + 4, hipY + 12, 62, 38, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#18181c';
  ctx.fill();

  // -------------------------------------------------------------------------
  // 4. FRONT ARM (2-Bone IK), BEER GLASS INTERACTION & HAND GRIP
  // -------------------------------------------------------------------------
  const targetWX = hipX + frontWristX;
  const targetWY = hipY + frontWristY;
  const frontArmIK = solveTwoBoneIK(shoulderX - 4, shoulderY + 18, targetWX, targetWY, 148, 154, false);

  // If pushing glass away on counter (Beat 9), draw sliding glass on bar counter
  if (showGlass && pose === 'push_away') {
    const push = smoothstep(0.08, 0.68, poseProgress);
    const glassX = lerp(248, 415, push) + glassOffsetX;
    const glassY = -562; // sits cleanly on mahogany bar counter top (1660 - 562 = 1098!)
    drawBeerGlass(ctx, {
      x: glassX,
      y: glassY,
      scale: 0.92,
      fillLevel: 0.84,
      tilt: Math.sin(push * Math.PI) * 0.04,
      time,
    });
  } else if (showGlass) {
    // Character holds foaming pint glass in hand (slightly sloshing if stumbling!)
    const sloshTilt =
      pose === 'stumble_walk' ? Math.sin(time * 4.4) * 0.16 : pose === 'laugh_order' ? -0.06 : 0;
    drawBeerGlass(ctx, {
      x: frontArmIK.endX + 26,
      y: frontArmIK.endY + 62,
      scale: 0.92,
      fillLevel: 0.85,
      tilt: sloshTilt,
      time,
    });
  }

  // Forearm skin capsule
  const forearmGrad = ctx.createLinearGradient(
    frontArmIK.midX,
    frontArmIK.midY - 22,
    frontArmIK.endX,
    frontArmIK.endY + 22
  );
  forearmGrad.addColorStop(0, '#d59a78');
  forearmGrad.addColorStop(0.55, '#edb897');
  forearmGrad.addColorStop(1, '#c78b6a');
  drawLimbCapsule(
    ctx,
    frontArmIK.midX,
    frontArmIK.midY,
    frontArmIK.endX,
    frontArmIK.endY,
    24,
    18,
    forearmGrad
  );

  // Subtle forearm hair ticks matching reference (frame_04)
  ctx.save();
  ctx.translate(frontArmIK.midX, frontArmIK.midY);
  ctx.rotate(frontArmIK.angle2);
  ctx.strokeStyle = 'rgba(110, 72, 52, 0.34)';
  ctx.lineWidth = 1.4;
  for (let h = 0; h < 9; h++) {
    const hx = 28 + h * 11;
    const hy = (h % 2 === 0 ? -1 : 1) * 5;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 7, hy + 2);
    ctx.stroke();
  }
  ctx.restore();

  // Sculpted Hand (gripping glass OR open upright palm pushing glass away in Beat 9!)
  ctx.save();
  ctx.translate(frontArmIK.endX, frontArmIK.endY);
  if (pose === 'push_away') {
    // Open upright pushing hand
    ctx.rotate(-0.25);
    drawRoundedRect(ctx, -12, -34, 34, 56, 14);
    ctx.fillStyle = '#eab391';
    ctx.fill();
    for (let f = 0; f < 4; f++) {
      drawRoundedRect(ctx, 12, -32 + f * 13, 24, 11, 5);
      ctx.fillStyle = '#f0be9e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 84, 62, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  } else {
    // Wrapped fingers gripping pint glass cleanly (matches frame_03!)
    ctx.rotate(-0.18);
    drawRoundedRect(ctx, -14, -22, 52, 46, 16);
    ctx.fillStyle = '#eab391';
    ctx.fill();
    for (let f = 0; f < 4; f++) {
      drawRoundedRect(ctx, 6, -20 + f * 11, 44, 10.5, 5);
      ctx.fillStyle = '#f2c2a3';
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 84, 62, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Upper arm warm ochre short sleeve overlapping elbow cleanly (matches frame_03 & frame_04!)
  const sleeveEndT = 0.78;
  const slvEndX = lerp(shoulderX - 4, frontArmIK.midX, sleeveEndT);
  const slvEndY = lerp(shoulderY + 18, frontArmIK.midY, sleeveEndT);
  const sleeveGrad = ctx.createLinearGradient(shoulderX - 40, shoulderY - 20, slvEndX + 30, slvEndY + 20);
  sleeveGrad.addColorStop(0, '#966d1c');
  sleeveGrad.addColorStop(0.6, '#d9ab43');
  sleeveGrad.addColorStop(1, '#ecc35e');
  drawLimbCapsule(ctx, shoulderX - 4, shoulderY + 18, slvEndX, slvEndY, 44, 38, sleeveGrad);

  // Crisp ochre sleeve cuff seam line
  ctx.save();
  ctx.translate(slvEndX, slvEndY);
  ctx.rotate(frontArmIK.angle1);
  ctx.beginPath();
  ctx.moveTo(-14, -37);
  ctx.lineTo(-14, 37);
  ctx.strokeStyle = '#7c5915';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 5. BEAT 2 OVERLAYS: GOLDEN SOUND-WAVE ARCS & POPPING SPEECH BUBBLES
  // -------------------------------------------------------------------------
  if (pose === 'laugh_order') {
    const mouthWorldX = neckBaseX + 95;
    const mouthWorldY = neckBaseY - 78;

    // Animated golden sound-wave arcs radiating outward (matches frame_03!)
    for (let wIdx = 0; wIdx < 3; wIdx++) {
      const wavePhase = ((time * 1.45 + wIdx / 3) % 1);
      const r = lerp(75, 345, wavePhase);
      const wAlpha = Math.sin(wavePhase * Math.PI) * 0.85;

      ctx.save();
      ctx.beginPath();
      ctx.arc(mouthWorldX, mouthWorldY + 35, r, -0.62, 0.62);
      ctx.strokeStyle = hexToRgba('#f6c453', wAlpha);
      ctx.lineWidth = lerp(16, 7, wavePhase);
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(246, 196, 83, 0.65)';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    }

    // Popping oversharing speech bubbles ("HA!", "TMI...", "+1 ROUND!")
    const bubbles = [
      { start: 0.16, dx: 185, dy: -225, text: 'HAHA!' },
      { start: 0.42, dx: 295, dy: -135, text: 'OVERSHARE...' },
      { start: 0.66, dx: 245, dy: -295, text: '1 MORE ROUND!' },
    ];
    for (const b of bubbles) {
      const bp = clamp((poseProgress - b.start) / 0.18, 0, 1);
      if (bp <= 0.01) continue;
      const pop = easeOutBack(bp, 1.6);

      ctx.save();
      ctx.translate(mouthWorldX + b.dx, mouthWorldY + b.dy);
      ctx.scale(pop, pop);

      ctx.font = `800 22px 'Inter', sans-serif`;
      const tw = ctx.measureText(b.text).width + 38;
      drawRoundedRect(ctx, -tw / 2, -26, tw, 52, 18);
      ctx.fillStyle = 'rgba(255, 248, 232, 0.94)';
      ctx.fill();
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Speech tail
      ctx.beginPath();
      ctx.moveTo(-18, 24);
      ctx.lineTo(-32, 40);
      ctx.lineTo(-2, 24);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#241811';
      ctx.fillText(b.text, 0, 1);
      ctx.restore();
    }
  }

  // -------------------------------------------------------------------------
  // 6. BEAT 3 OVERLAYS: SUBTLE SWAYING BALANCE ARCS ("CROSSING A MOVING BOAT")
  // -------------------------------------------------------------------------
  if (pose === 'stumble_walk') {
    ctx.save();
    const sway = Math.sin(time * 3.74);
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.42)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(neckBaseX, neckBaseY - 140, 155, -Math.PI * 0.82 + sway * 0.12, -Math.PI * 0.18 + sway * 0.12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
}
