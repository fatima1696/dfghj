// 2.5D Vector Props, Moody Late-Night Bar Environment, Beer Pint Glass & Medical Infographic Cards
// Pure HTML5 Canvas 2D / Bezier vector rendering — zero 3D primitives.

import {
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeOutBack,
  easeInOutCubic,
  hash11,
  drawRoundedRect,
  hexToRgba,
  lerpColor,
} from './math.js';
import { drawAnatomicalBrain } from './brain.js';

// ---------------------------------------------------------------------------
// 1. FOAMING NONIC PINT / HALF-PINT BEER GLASS
// ---------------------------------------------------------------------------
export function drawBeerGlass(ctx, opts = {}) {
  const {
    x = 0,
    y = 0, // center of glass base
    scale = 1,
    fillLevel = 0.84, // 0.48 for half glass (1 unit), 0.86 for full pint (2 units)
    tilt = 0,
    time = 0,
    showFoam = true,
    alpha = 1,
  } = opts;

  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  const h = 210;
  const baseW = 46;
  const bulgeW = 62;
  const rimW = 60;

  function traceGlassOuter(inset = 0) {
    const bw = baseW - inset;
    const gw = bulgeW - inset;
    const rw = rimW - inset;
    const topY = -h + inset * 0.6;
    const botY = -inset * 0.8;
    ctx.beginPath();
    ctx.moveTo(-bw, botY);
    // Taper out to British nonic bulge near upper quarter
    ctx.bezierCurveTo(-bw - 4, -h * 0.42, -gw + 3, -h * 0.66, -gw, -h * 0.76);
    ctx.bezierCurveTo(-gw - 2, -h * 0.83, -rw + 2, -h * 0.9, -rw, topY);
    ctx.lineTo(rw, topY);
    ctx.bezierCurveTo(rw - 2, -h * 0.9, gw + 2, -h * 0.83, gw, -h * 0.76);
    ctx.bezierCurveTo(gw - 3, -h * 0.66, bw + 4, -h * 0.42, bw, botY);
    ctx.closePath();
  }

  // Subtle warm glow & contact shadow under glass base
  const baseShadow = ctx.createRadialGradient(0, 4, 4, 0, 4, 68);
  baseShadow.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  baseShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = baseShadow;
  ctx.beginPath();
  ctx.ellipse(0, 4, 66, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back glass wall fill
  traceGlassOuter(0);
  ctx.fillStyle = 'rgba(255, 248, 235, 0.12)';
  ctx.fill();

  // Clip inner liquid + rising carbonation + foam head
  ctx.save();
  traceGlassOuter(5.5);
  ctx.clip();

  const liquidTopY = -12 - (h - 28) * clamp(fillLevel, 0.08, 0.92);
  const foamH = showFoam ? lerp(18, 30, clamp(fillLevel, 0.3, 0.9)) : 0;
  const beerTopY = liquidTopY + foamH * 0.45;

  // Golden amber beer gradient
  const beerGrad = ctx.createLinearGradient(-56, liquidTopY, 56, 0);
  beerGrad.addColorStop(0, '#fad161');
  beerGrad.addColorStop(0.45, '#eba834');
  beerGrad.addColorStop(0.85, '#ce7c19');
  beerGrad.addColorStop(1, '#9e530c');
  ctx.fillStyle = beerGrad;
  ctx.fillRect(-75, beerTopY, 150, h + 10);

  // Warm inner core radiance
  const coreGlow = ctx.createRadialGradient(0, (beerTopY - 10) * 0.5, 6, 0, -h * 0.45, 64);
  coreGlow.addColorStop(0, 'rgba(255, 238, 158, 0.48)');
  coreGlow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = coreGlow;
  ctx.fillRect(-75, beerTopY, 150, h);

  // Deterministic effervescent bubbles rising through beer
  for (let i = 0; i < 24; i++) {
    const seed = hash11(i * 19.37);
    const speed = 0.28 + hash11(i * 7.1) * 0.35;
    const cycle = (time * speed + seed) % 1;
    const bx = (hash11(i * 31.7) - 0.5) * 82 * (0.65 + 0.35 * (1 - cycle));
    const by = lerp(-14, beerTopY + 6, cycle);
    const br = 1.4 + hash11(i * 11.9) * 2.3;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 248, 214, ${0.28 + (1 - cycle) * 0.4})`;
    ctx.fill();
  }

  // Creamy ivory foam head
  if (showFoam && fillLevel > 0.12) {
    const foamGrad = ctx.createLinearGradient(0, liquidTopY - 8, 0, beerTopY + 8);
    foamGrad.addColorStop(0, '#fffdf7');
    foamGrad.addColorStop(0.65, '#f6ebd5');
    foamGrad.addColorStop(1, '#e4cfa8');
    ctx.fillStyle = foamGrad;

    ctx.beginPath();
    ctx.moveTo(-72, beerTopY + 4);
    ctx.lineTo(-72, liquidTopY + 2);
    ctx.quadraticCurveTo(-36, liquidTopY - 6, 0, liquidTopY + 1);
    ctx.quadraticCurveTo(36, liquidTopY - 5, 72, liquidTopY + 2);
    ctx.lineTo(72, beerTopY + 4);
    ctx.closePath();
    ctx.fill();

    // Subtle micro-foam bubbles
    ctx.fillStyle = 'rgba(210, 184, 140, 0.35)';
    for (let i = 0; i < 14; i++) {
      const fx = -52 + i * 8 + (hash11(i * 5.3) - 0.5) * 4;
      const fy = liquidTopY + 4 + hash11(i * 9.7) * (foamH * 0.55);
      const fr = 1.6 + hash11(i * 3.1) * 2.4;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end inner clip

  // Heavy glass base sham
  ctx.beginPath();
  ctx.moveTo(-baseW + 2, -2);
  ctx.lineTo(baseW - 2, -2);
  ctx.lineTo(baseW - 4, -14);
  ctx.lineTo(-baseW + 4, -14);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fill();

  // Vertical glass specular highlight streaks
  ctx.beginPath();
  ctx.moveTo(-bulgeW + 13, -h + 16);
  ctx.bezierCurveTo(-bulgeW + 11, -h * 0.72, -baseW + 12, -h * 0.38, -baseW + 11, -18);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bulgeW - 11, -h + 22);
  ctx.bezierCurveTo(bulgeW - 10, -h * 0.72, baseW - 10, -h * 0.38, baseW - 10, -20);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Outer glass contour & top lip rim
  traceGlassOuter(0);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.62)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -h, rimW, 5.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. MOUNTED DARTBOARD & GLOWING BOTTLE SHELF HELPERS
// ---------------------------------------------------------------------------
function drawDartboard(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);

  // Drop shadow on brick wall
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.arc(0, 0, r + 18, 0, Math.PI * 2);
  ctx.fillStyle = '#4e3728';
  ctx.fill();
  ctx.restore();

  // Wooden cabinet bezel
  const woodGrad = ctx.createLinearGradient(-r, -r, r, r);
  woodGrad.addColorStop(0, '#6e4e3a');
  woodGrad.addColorStop(1, '#3b271c');
  ctx.beginPath();
  ctx.arc(0, 0, r + 18, 0, Math.PI * 2);
  ctx.fillStyle = woodGrad;
  ctx.fill();

  // Matte black outer number ring
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#151312';
  ctx.fill();

  const boardR = r * 0.82;
  const dblIn = boardR * 0.91;
  const trpOut = boardR * 0.61;
  const trpIn = boardR * 0.52;

  for (let i = 0; i < 20; i++) {
    const a0 = (i / 20) * Math.PI * 2 - Math.PI / 20;
    const a1 = ((i + 1) / 20) * Math.PI * 2 - Math.PI / 20;
    const isEven = i % 2 === 0;

    // Main wedge
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, boardR, a0, a1);
    ctx.closePath();
    ctx.fillStyle = isEven ? '#191716' : '#efe3cd';
    ctx.fill();

    // Double ring
    ctx.beginPath();
    ctx.arc(0, 0, boardR, a0, a1);
    ctx.arc(0, 0, dblIn, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = isEven ? '#c83a2e' : '#267d49';
    ctx.fill();

    // Treble ring
    ctx.beginPath();
    ctx.arc(0, 0, trpOut, a0, a1);
    ctx.arc(0, 0, trpIn, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = isEven ? '#c83a2e' : '#267d49';
    ctx.fill();
  }

  // Wire spider lines
  ctx.strokeStyle = 'rgba(220, 215, 205, 0.42)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 20;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * boardR, Math.sin(a) * boardR);
    ctx.stroke();
  }

  // Outer bull & inner bullseye
  ctx.beginPath();
  ctx.arc(0, 0, boardR * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = '#267d49';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, boardR * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = '#c83a2e';
  ctx.fill();

  // Planted steel-tip dart with crimson flight
  ctx.save();
  ctx.translate(46, 22);
  ctx.rotate(0.58);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(54, 0);
  ctx.strokeStyle = '#cfd5dc';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(50, 0);
  ctx.lineTo(76, -15);
  ctx.lineTo(84, 0);
  ctx.lineTo(76, 15);
  ctx.closePath();
  ctx.fillStyle = '#d83c2e';
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawBottle(ctx, x, bottomY, opts) {
  const { w = 38, h = 136, bodyColor = '#4a6b82', capColor = '#e0b85c', shape = 'tall' } = opts;
  ctx.save();
  ctx.translate(x, bottomY);

  const neckW = w * 0.32;
  const shoulderY = shape === 'squat' ? -h * 0.58 : -h * 0.66;
  const neckTopY = -h + 14;

  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(-w / 2, shoulderY + 14);
  ctx.quadraticCurveTo(-w / 2, shoulderY, -neckW / 2, shoulderY - 12);
  ctx.lineTo(-neckW / 2, neckTopY);
  ctx.lineTo(neckW / 2, neckTopY);
  ctx.lineTo(neckW / 2, shoulderY - 12);
  ctx.quadraticCurveTo(w / 2, shoulderY, w / 2, shoulderY + 14);
  ctx.lineTo(w / 2, 0);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, bodyColor);
  grad.addColorStop(0.35, lerpColor(bodyColor, '#ffffff', 0.22));
  grad.addColorStop(1, lerpColor(bodyColor, '#0b0806', 0.38));
  ctx.fillStyle = grad;
  ctx.fill();

  // Bottle cap / cork
  drawRoundedRect(ctx, -neckW * 0.54, -h, neckW * 1.08, 15, 3);
  ctx.fillStyle = capColor;
  ctx.fill();

  // Cream label with minimalist dark bar lines
  const labelH = Math.min(40, Math.abs(shoulderY) * 0.45);
  const labelY = shoulderY * 0.55 - labelH * 0.3;
  drawRoundedRect(ctx, -w * 0.44, labelY, w * 0.88, labelH, 3);
  ctx.fillStyle = '#efe3c8';
  ctx.fill();

  ctx.fillStyle = 'rgba(45, 32, 22, 0.55)';
  ctx.fillRect(-w * 0.3, labelY + labelH * 0.32, w * 0.6, 3.5);
  ctx.fillRect(-w * 0.22, labelY + labelH * 0.58, w * 0.44, 2.5);

  // Specular highlight line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-w * 0.32, -10);
  ctx.lineTo(-w * 0.32, shoulderY + 14);
  ctx.stroke();

  ctx.restore();
}

function drawGlowingBottleShelf(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);

  // Recessed warm wood cabinet frame
  drawRoundedRect(ctx, 0, 0, w, h, 8);
  const backGrad = ctx.createLinearGradient(0, 0, 0, h);
  backGrad.addColorStop(0, '#5e3f25');
  backGrad.addColorStop(0.5, '#78502e');
  backGrad.addColorStop(1, '#442b19');
  ctx.fillStyle = backGrad;
  ctx.fill();

  // Inner ambient amber backlight
  const glow = ctx.createRadialGradient(w * 0.45, h * 0.48, 20, w * 0.45, h * 0.48, w * 0.85);
  glow.addColorStop(0, 'rgba(248, 198, 104, 0.38)');
  glow.addColorStop(1, 'rgba(40, 22, 12, 0.35)');
  ctx.fillStyle = glow;
  ctx.fillRect(10, 10, w - 20, h - 20);

  const shelfYs = [195, 425, 655];
  const shelfBottles = [
    [
      { dx: 88, w: 42, h: 128, bodyColor: '#5c3c28', capColor: '#3a2216', shape: 'squat' },
      { dx: 185, w: 38, h: 152, bodyColor: '#cfd6d8', capColor: '#8d969c', shape: 'tall' },
      { dx: 282, w: 44, h: 134, bodyColor: '#4b2d1d', capColor: '#d9ad4b', shape: 'squat' },
    ],
    [
      { dx: 64, w: 40, h: 162, bodyColor: '#698399', capColor: '#445869', shape: 'tall' },
      { dx: 242, w: 44, h: 148, bodyColor: '#4e7c3e', capColor: '#d8b44c', shape: 'tall' },
      { dx: 332, w: 42, h: 144, bodyColor: '#9e473e', capColor: '#2d1a18', shape: 'tall' },
    ],
    [
      { dx: 62, w: 38, h: 156, bodyColor: '#d4dce0', capColor: '#e0bc56', shape: 'tall' },
      { dx: 142, w: 44, h: 126, bodyColor: '#54331e', capColor: '#7a4b2c', shape: 'squat' },
      { dx: 312, w: 42, h: 154, bodyColor: '#9c682c', capColor: '#d8b24c', shape: 'tall' },
    ],
  ];

  shelfYs.forEach((sy, idx) => {
    // Under-shelf warm LED strip glow
    const stripY = idx === 0 ? 14 : shelfYs[idx - 1] + 16;
    const ledGrad = ctx.createLinearGradient(0, stripY, 0, stripY + 65);
    ledGrad.addColorStop(0, 'rgba(255, 214, 130, 0.34)');
    ledGrad.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = ledGrad;
    ctx.fillRect(14, stripY, w - 28, 65);

    for (const b of shelfBottles[idx]) {
      drawBottle(ctx, b.dx, sy, b);
    }

    // Solid wood shelf plank
    ctx.fillStyle = '#8b623f';
    ctx.fillRect(10, sy, w - 20, 14);
    ctx.fillStyle = '#523620';
    ctx.fillRect(10, sy + 10, w - 20, 6);
  });

  // Outer dark mahogany cabinet border
  ctx.strokeStyle = '#2a1a11';
  ctx.lineWidth = 18;
  ctx.strokeRect(0, 0, w, h);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. FULL MULTI-PLANE MOODY LATE-NIGHT BAR ENVIRONMENT
// ---------------------------------------------------------------------------
export function drawBarEnvironment(ctx, opts = {}) {
  const {
    camX = 0, // camera horizontal world offset for multi-plane parallax
    camY = 0,
    floorY = 1660,
    showCounter = true,
    showStool = true,
    showSpotlight = true,
    spotlightAlpha = 1,
    time = 0,
  } = opts;

  // Base #15110e backdrop
  ctx.fillStyle = '#15110e';
  ctx.fillRect(-400, -400, 1880, 2720);

  // =========================================================================
  // PLANE 1: BACKGROUND WALL, BRICKWORK, DARTBOARD & BOTTLE SHELF (0.4x parallax)
  // =========================================================================
  ctx.save();
  ctx.translate(-camX * 0.4, -camY * 0.4);

  // Subtle staggered dark brick texture across upper tavern wall
  const brickH = 44;
  const brickW = 116;
  for (let row = -3; row < 28; row++) {
    const by = row * brickH;
    const offset = (row % 2) * (brickW * 0.5);
    for (let col = -3; col < 15; col++) {
      const bx = col * brickW + offset;
      const shade = hash11(row * 31 + col * 17);
      ctx.fillStyle = lerpColor('#1d1511', '#2b1e17', shade * 0.85);
      drawRoundedRect(ctx, bx + 3, by + 3, brickW - 6, brickH - 6, 3);
      ctx.fill();
    }
  }

  // Far-left moody night window trim
  ctx.fillStyle = '#2d1e15';
  ctx.fillRect(-120, 390, 175, 680);
  const nightGlass = ctx.createLinearGradient(-100, 415, 35, 1040);
  nightGlass.addColorStop(0, '#0a1322');
  nightGlass.addColorStop(1, '#122238');
  ctx.fillStyle = nightGlass;
  ctx.fillRect(-100, 415, 134, 630);
  ctx.fillStyle = '#3d291d';
  ctx.fillRect(-130, 378, 196, 20);
  ctx.fillRect(-130, 1054, 196, 22);

  // Small framed vintage landscape print beside dartboard
  ctx.save();
  ctx.fillStyle = '#4a3525';
  drawRoundedRect(ctx, 84, 492, 98, 122, 4);
  ctx.fill();
  ctx.fillStyle = '#8b7a58';
  ctx.fillRect(92, 500, 82, 106);
  ctx.beginPath();
  ctx.arc(146, 526, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#d7c39a';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(92, 582);
  ctx.quadraticCurveTo(128, 548, 174, 578);
  ctx.lineTo(174, 606);
  ctx.lineTo(92, 606);
  ctx.closePath();
  ctx.fillStyle = '#536443';
  ctx.fill();
  ctx.restore();

  // Mounted circular dartboard
  drawDartboard(ctx, 218, 678, 174);

  // Glowing backlit liquor bottle shelf behind counter
  drawGlowingBottleShelf(ctx, 715, 385, 420, 705);

  // Lower dark mahogany wainscoting paneling (y = 1135..floorY)
  const wainGrad = ctx.createLinearGradient(0, 1135, 0, floorY);
  wainGrad.addColorStop(0, '#3a251b');
  wainGrad.addColorStop(0.12, '#2b1b13');
  wainGrad.addColorStop(1, '#1a100b');
  ctx.fillStyle = wainGrad;
  ctx.fillRect(-350, 1135, 1850, floorY - 1135);

  // Chair rail molding ledge
  ctx.fillStyle = '#4b3123';
  ctx.fillRect(-350, 1126, 1850, 16);
  ctx.fillStyle = '#1b110c';
  ctx.fillRect(-350, 1142, 1850, 5);

  // Recessed rectangular wood panel frames
  for (let px = -220; px < 1350; px += 235) {
    ctx.strokeStyle = '#190f0a';
    ctx.lineWidth = 6;
    ctx.strokeRect(px, 1185, 195, floorY - 1245);
    ctx.strokeStyle = '#3c271c';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 6, 1191, 183, floorY - 1257);
  }

  ctx.restore();

  // =========================================================================
  // PLANE 2: HARDWOOD FLOOR, MAHOGANY BAR COUNTER, BARSTOOL & PENDANT LAMP (1.0x)
  // =========================================================================
  ctx.save();
  ctx.translate(-camX, -camY);

  // Hardwood floor planks
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, 2050);
  floorGrad.addColorStop(0, '#2e1e15');
  floorGrad.addColorStop(0.45, '#21150e');
  floorGrad.addColorStop(1, '#120b08');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-450, floorY, 2050, 420);

  ctx.strokeStyle = 'rgba(12, 7, 5, 0.65)';
  ctx.lineWidth = 2;
  for (let fy = floorY + 36; fy < 1960; fy += 46) {
    ctx.beginPath();
    ctx.moveTo(-450, fy);
    ctx.lineTo(1600, fy);
    ctx.stroke();
  }

  if (showCounter) {
    const barX = 600;
    const barTopY = 1098;

    // Bar front mahogany cabinet
    const frontGrad = ctx.createLinearGradient(barX, barTopY, barX, floorY);
    frontGrad.addColorStop(0, '#362217');
    frontGrad.addColorStop(1, '#1e120c');
    ctx.fillStyle = frontGrad;
    ctx.fillRect(barX, barTopY + 26, 720, floorY - barTopY - 26);

    // Recessed panels on bar front
    for (let bx = barX + 36; bx < barX + 640; bx += 225) {
      ctx.strokeStyle = '#150c08';
      ctx.lineWidth = 6;
      ctx.strokeRect(bx, barTopY + 66, 185, floorY - barTopY - 135);
      ctx.strokeStyle = '#482f21';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx + 6, barTopY + 72, 173, floorY - barTopY - 147);
    }

    // Overhanging beveled mahogany bar counter top
    const topGrad = ctx.createLinearGradient(barX - 26, barTopY, barX - 26, barTopY + 34);
    topGrad.addColorStop(0, '#684531');
    topGrad.addColorStop(0.5, '#4b3021');
    topGrad.addColorStop(1, '#2a1911');
    ctx.fillStyle = topGrad;
    drawRoundedRect(ctx, barX - 26, barTopY, 760, 34, 5);
    ctx.fill();

    // Red & cream coasters on bar top
    for (const cx of [775, 1035]) {
      ctx.beginPath();
      ctx.ellipse(cx, barTopY + 2, 58, 7.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8dcc8';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, barTopY + 2, 42, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b63b2e';
      ctx.fill();
    }

    // Brushed brass footrail + stanchions
    const railY = floorY - 82;
    for (const sx of [765, 1140]) {
      ctx.fillStyle = '#8b6a2c';
      ctx.fillRect(sx - 8, railY, 16, 82);
      ctx.beginPath();
      ctx.ellipse(sx, floorY + 2, 28, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6e5220';
      ctx.fill();
    }
    const brassGrad = ctx.createLinearGradient(0, railY - 9, 0, railY + 10);
    brassGrad.addColorStop(0, '#f3d58d');
    brassGrad.addColorStop(0.5, '#c79e46');
    brassGrad.addColorStop(1, '#75581e');
    ctx.fillStyle = brassGrad;
    drawRoundedRect(ctx, barX - 18, railY - 8, 730, 18, 9);
    ctx.fill();
  }

  if (showStool) {
    const sx = 962;
    const seatY = 1326;
    const baseY = floorY + 28;

    // Floor contact shadow
    ctx.beginPath();
    ctx.ellipse(sx, baseY + 4, 92, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fill();

    // Chrome base disc & center post + angled tripod legs
    const chromeGrad = ctx.createLinearGradient(sx - 70, 0, sx + 70, 0);
    chromeGrad.addColorStop(0, '#8d949e');
    chromeGrad.addColorStop(0.45, '#eef2f6');
    chromeGrad.addColorStop(1, '#68707a');

    ctx.lineCap = 'round';
    ctx.strokeStyle = chromeGrad;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(sx - 16, seatY + 26);
    ctx.lineTo(sx - 56, baseY - 88);
    ctx.moveTo(sx + 16, seatY + 26);
    ctx.lineTo(sx + 56, baseY - 88);
    ctx.stroke();

    // Center pedestal column
    ctx.fillStyle = chromeGrad;
    ctx.fillRect(sx - 9, seatY + 24, 18, baseY - seatY - 30);

    // Chrome footring
    ctx.beginPath();
    ctx.ellipse(sx, baseY - 90, 62, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#dfe5ec';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Chrome base disc
    ctx.beginPath();
    ctx.ellipse(sx, baseY, 74, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = chromeGrad;
    ctx.fill();

    // Plush crimson barstool seat cushion with white tack rivets
    const seatGrad = ctx.createLinearGradient(sx - 105, seatY - 22, sx + 105, seatY + 32);
    seatGrad.addColorStop(0, '#d24638');
    seatGrad.addColorStop(0.55, '#a82c21');
    seatGrad.addColorStop(1, '#6d1811');
    ctx.fillStyle = seatGrad;
    drawRoundedRect(ctx, sx - 104, seatY - 16, 208, 48, 22);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(sx, seatY - 12, 100, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#db5345';
    ctx.fill();

    // White upholstery rivets
    ctx.fillStyle = '#f2e8dc';
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.arc(sx + i * 17, seatY + 12, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Overhead dark green pendant lamp + warm spotlight cone + drifting dust motes
  if (showSpotlight && spotlightAlpha > 0.01) {
    const lampX = 835;
    const lampY = 392;

    ctx.save();
    ctx.globalAlpha *= spotlightAlpha;

    // Volumetric spotlight cone angling down-left across bar & raised beer glass
    ctx.beginPath();
    ctx.moveTo(lampX - 115, lampY + 18);
    ctx.lineTo(lampX + 115, lampY + 18);
    ctx.lineTo(lampX + 340, 1520);
    ctx.lineTo(lampX - 540, 1520);
    ctx.closePath();

    const coneGrad = ctx.createLinearGradient(lampX, lampY + 10, lampX - 100, 1460);
    coneGrad.addColorStop(0, 'rgba(248, 202, 104, 0.28)');
    coneGrad.addColorStop(0.45, 'rgba(246, 196, 83, 0.14)');
    coneGrad.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = coneGrad;
    ctx.fill();

    // Drifting golden dust motes inside spotlight cone
    for (let i = 0; i < 24; i++) {
      const u = hash11(i * 13.7);
      const v = hash11(i * 29.3);
      const mx = lerp(lampX - 310, lampX + 170, u) + Math.sin(time * (0.45 + u * 0.4) + i) * 22;
      const my = lerp(lampY + 90, 1280, v) + Math.cos(time * (0.35 + v * 0.3) + i * 1.7) * 18;
      const mr = 2.0 + hash11(i * 41.1) * 3.4;
      const twinkle = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 1.8 + i * 2.3));
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 142, ${twinkle})`;
      ctx.fill();
    }

    // Lamp cord
    ctx.strokeStyle = '#0d0c0b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lampX, -120);
    ctx.lineTo(lampX, lampY - 96);
    ctx.stroke();

    // Lamp underside warm bulb glow
    ctx.beginPath();
    ctx.ellipse(lampX, lampY + 16, 134, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#332d22';
    ctx.fill();

    const bulbGlow = ctx.createRadialGradient(lampX, lampY + 18, 6, lampX, lampY + 18, 125);
    bulbGlow.addColorStop(0, 'rgba(255, 232, 165, 0.65)');
    bulbGlow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = bulbGlow;
    ctx.beginPath();
    ctx.ellipse(lampX, lampY + 18, 130, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Matte dark forest-green dome pendant shade
    ctx.beginPath();
    ctx.moveTo(lampX - 136, lampY + 16);
    ctx.bezierCurveTo(lampX - 122, lampY - 104, lampX + 122, lampY - 104, lampX + 136, lampY + 16);
    ctx.closePath();
    const shadeGrad = ctx.createLinearGradient(lampX - 130, lampY - 90, lampX + 130, lampY + 16);
    shadeGrad.addColorStop(0, '#1a2921');
    shadeGrad.addColorStop(0.5, '#111c16');
    shadeGrad.addColorStop(1, '#0a100d');
    ctx.fillStyle = shadeGrad;
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 4. BEAT 4: HIPPOCAMPUS LIVE REC TIMESTAMP & BLANKING NIGHT-MEMORY POLAROIDS
// ---------------------------------------------------------------------------
export function drawMemoryPolaroidsAndRec(ctx, opts = {}) {
  const { progress = 0, time = 0 } = opts;
  // progress 0 -> 1 drives clock 11:12 PM -> 12:51 AM and blanks/drops Polaroid cards

  const cards = [
    { x: 215, y: 1120, rot: -0.14, label: '11:18 PM', blankAt: 0.14, dropAt: 0.36, scene: 'cheers' },
    { x: 475, y: 1190, rot: 0.08, label: '11:46 PM', blankAt: 0.28, dropAt: 0.52, scene: 'laugh' },
    { x: 785, y: 1135, rot: 0.15, label: '12:16 AM', blankAt: 0.42, dropAt: 0.68, scene: 'neon' },
    { x: 325, y: 1335, rot: -0.09, label: '12:48 AM', blankAt: 0.56, dropAt: 0.82, scene: 'cab' },
  ];

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const blankP = smoothstep(c.blankAt, c.blankAt + 0.16, progress);
    const dropP = Math.pow(clamp((progress - c.dropAt) / 0.26, 0, 1), 2.1);
    const cardAlpha = 1 - smoothstep(0.75, 1.0, dropP);
    if (cardAlpha <= 0.01) continue;

    ctx.save();
    const bob = Math.sin(time * 2.1 + i * 1.4) * 7 * (1 - dropP);
    ctx.translate(c.x, c.y + bob + dropP * 460);
    ctx.rotate(c.rot + dropP * (i % 2 === 0 ? -0.32 : 0.32));
    ctx.globalAlpha = cardAlpha;

    const cw = 216;
    const ch = 236;

    // Polaroid frame shadow & dark slate/ivory border
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 12);
    ctx.fillStyle = lerpColor('#efe6d8', '#3c495c', blankP);
    ctx.fill();
    ctx.restore();

    // Inner photo area
    const pw = cw - 24;
    const ph = ch - 62;
    ctx.save();
    drawRoundedRect(ctx, -pw / 2, -ch / 2 + 12, pw, ph, 6);
    ctx.clip();

    // Warm night memory mini-illustration before blanking out
    ctx.fillStyle = '#2a1d17';
    ctx.fillRect(-pw / 2, -ch / 2 + 12, pw, ph);

    if (blankP < 0.98) {
      ctx.save();
      ctx.globalAlpha *= 1 - blankP;
      const g = ctx.createRadialGradient(0, -18, 6, 0, -18, 95);
      g.addColorStop(0, '#f6c453');
      g.addColorStop(1, '#3b2316');
      ctx.fillStyle = g;
      ctx.fillRect(-pw / 2, -ch / 2 + 12, pw, ph);

      // Stylized memory silhouette (two clinking glasses / bar lights)
      ctx.fillStyle = '#1b110c';
      ctx.beginPath();
      ctx.arc(-28, -8, 22, 0, Math.PI * 2);
      ctx.arc(32, -4, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-52, 16, 48, 56);
      ctx.fillRect(10, 18, 44, 54);
      ctx.restore();
    }

    // Blank static dark scanlines (matches frame_05!)
    if (blankP > 0.02) {
      ctx.save();
      ctx.globalAlpha *= blankP;
      ctx.fillStyle = '#0d131d';
      ctx.fillRect(-pw / 2, -ch / 2 + 12, pw, ph);

      for (let sy = -ch / 2 + 20; sy < -ch / 2 + 12 + ph; sy += 7) {
        const lineAlpha = 0.08 + 0.16 * hash11(sy * 3.7 + Math.floor(time * 12));
        ctx.fillStyle = `rgba(130, 165, 210, ${lineAlpha})`;
        ctx.fillRect(-pw / 2, sy, pw, 2.5);
      }
      ctx.restore();
    }
    ctx.restore();

    // Timestamp caption on bottom strip of Polaroid
    ctx.font = `700 20px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = blankP > 0.5 ? '#cfdbe8' : '#2b211a';
    ctx.fillText(c.label, 0, ch / 2 - 24);

    ctx.restore();
  }

  // Live REC Timestamp Pill Badge at bottom center (11:12 PM -> 12:51 AM -> REC OFF)
  const totalMins = Math.round(lerp(0, 99, clamp(progress * 1.15, 0, 1))); // 11:12 PM + 99m = 12:51 AM
  const rawMin = 23 * 60 + 12 + totalMins;
  const hr24 = Math.floor(rawMin / 60) % 24;
  const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
  const mm = String(rawMin % 60).padStart(2, '0');
  const ampm = hr24 >= 12 ? 'PM' : 'AM';
  const recOffline = progress > 0.38;

  ctx.save();
  const pillW = 480;
  const pillH = 98;
  const px = 540 - pillW / 2;
  const py = 1625;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  drawRoundedRect(ctx, px, py, pillW, pillH, 24);
  ctx.fillStyle = 'rgba(42, 34, 28, 0.92)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Recording dot (glowing crimson while active -> muted slate-blue when offline, matching frame_05!)
  const blink = recOffline ? 1 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 8));
  ctx.beginPath();
  ctx.arc(px + 50, py + pillH / 2, 14, 0, Math.PI * 2);
  ctx.fillStyle = recOffline ? '#4e6788' : `rgba(235, 68, 54, ${blink})`;
  ctx.fill();

  ctx.font = `800 32px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = recOffline ? '#7e93ad' : '#f28b82';
  ctx.fillText('REC', px + 80, py + pillH / 2 + 2);

  ctx.font = `800 56px 'Inter', sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${hr12}:${mm}`, px + 178, py + pillH / 2 + 2);

  ctx.font = `700 28px 'Inter', sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillText(ampm, px + 372, py + pillH / 2 + 8);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 5. BEAT 5: UPPER-BODY LUNG X-RAY & SINUSOIDAL BREATHING WAVE MONITOR
// ---------------------------------------------------------------------------
export function drawLungXrayAndBreathingMonitor(ctx, opts = {}) {
  const {
    chestX = 485,
    chestY = 1185,
    brainstemX = 482,
    brainstemY = 748,
    slowdown = 0, // 0 -> 1 slows & flattens breathing wave
    alpha = 1,
    time = 0,
  } = opts;

  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;

  // Breathing phase & amplitude (slows down and flattens as brainstem powers down)
  const amp = lerp(1.0, 0.14, easeInOutCubic(slowdown));
  const breathCycle = Math.sin(time * lerp(3.1, 1.1, slowdown)) * amp;
  const lungExpand = 1 + breathCycle * 0.065;

  // Glowing golden vagus/phrenic nerve pathway from brainstem down to lungs (frame_06!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(brainstemX, brainstemY);
  ctx.bezierCurveTo(
    brainstemX - 42,
    brainstemY + 85,
    chestX - 68,
    chestY - 245,
    chestX - 10,
    chestY - 155
  );
  const nerveAlpha = lerp(0.9, 0.25, slowdown);
  ctx.shadowColor = '#f6c453';
  ctx.shadowBlur = 18 * nerveAlpha;
  ctx.strokeStyle = hexToRgba('#ffe08a', nerveAlpha);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Thoracic X-ray Cutaway Capsule over torso (matches frame_06!)
  ctx.save();
  ctx.translate(chestX, chestY);

  const cw = 320;
  const ch = 415;
  drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 148);

  ctx.fillStyle = '#1f0b09';
  ctx.fill();

  // Ribcage subtle horizontal curved ribs inside thoracic cavity
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(138, 92, 82, 0.28)';
  ctx.lineWidth = 14;
  for (let ry = -145; ry <= 145; ry += 52) {
    ctx.beginPath();
    ctx.moveTo(-175, ry + 14);
    ctx.quadraticCurveTo(0, ry - 18, 175, ry + 14);
    ctx.stroke();
  }

  // Animated Anatomical Lungs + Trachea & Bronchial Tree
  ctx.save();
  ctx.scale(lungExpand, lungExpand);

  // Pink-coral lung lobes
  ctx.beginPath();
  // Posterior/right lobe + anterior lobe in side-3/4 cutaway
  ctx.moveTo(-18, -112);
  ctx.bezierCurveTo(-88, -108, -112, -24, -102, 82);
  ctx.bezierCurveTo(-96, 118, -42, 118, -6, 112);
  ctx.bezierCurveTo(38, 122, 84, 124, 90, 96);
  ctx.bezierCurveTo(98, 12, 76, -98, 8, -112);
  ctx.closePath();

  const lungGrad = ctx.createRadialGradient(-10, -15, 16, 0, 10, 140);
  lungGrad.addColorStop(0, lerpColor('#f5a596', '#697a92', slowdown * 0.65));
  lungGrad.addColorStop(0.7, lerpColor('#d87467', '#44556d', slowdown * 0.65));
  lungGrad.addColorStop(1, lerpColor('#9b473e', '#2b394d', slowdown * 0.65));
  ctx.fillStyle = lungGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(92, 36, 32, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Trachea & branching bronchial tree
  ctx.strokeStyle = '#f8e6dc';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(8, -142);
  ctx.lineTo(4, -36);
  ctx.stroke();

  ctx.lineWidth = 5.5;
  const branches = [
    [[4, -36], [-24, 24], [-58, 76]],
    [[-24, 24], [-64, 14]],
    [[-12, -4], [-54, -32]],
    [[4, -36], [34, 18], [58, 72]],
    [[22, -6], [56, -24]],
    [[-34, 48], [-22, 92]],
  ];
  for (const br of branches) {
    ctx.beginPath();
    ctx.moveTo(br[0][0], br[0][1]);
    for (let k = 1; k < br.length; k++) ctx.lineTo(br[k][0], br[k][1]);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore(); // end thoracic clip

  // Multi-layer ivory bone cutaway border matching skull cutaway
  drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 148);
  ctx.strokeStyle = '#6f4e40';
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.strokeStyle = '#f3dfd3';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = '#cfa998';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.restore();

  // Leader callouts: BRAINSTEM & LUNGS
  ctx.save();
  ctx.font = `800 30px 'Inter', sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(15, 10, 8, 0.9)';
  ctx.lineWidth = 5;

  // LUNGS callout
  ctx.textAlign = 'right';
  ctx.strokeText('LUNGS', chestX - 208, chestY + 128);
  ctx.fillText('LUNGS', chestX - 208, chestY + 128);
  ctx.beginPath();
  ctx.moveTo(chestX - 196, chestY + 120);
  ctx.lineTo(chestX - 82, chestY + 72);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(chestX - 82, chestY + 72, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // BRAINSTEM callout
  ctx.strokeStyle = 'rgba(15, 10, 8, 0.9)';
  ctx.lineWidth = 5;
  ctx.strokeText('BRAINSTEM', brainstemX - 135, brainstemY + 42);
  ctx.fillText('BRAINSTEM', brainstemX - 135, brainstemY + 42);
  ctx.beginPath();
  ctx.moveTo(brainstemX - 122, brainstemY + 34);
  ctx.lineTo(brainstemX - 4, brainstemY - 6);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(brainstemX - 4, brainstemY - 6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bottom dark glass BREATHING sinusoidal wave monitor (matches frame_06!)
  const boxX = 88;
  const boxY = 1525;
  const boxW = 904;
  const boxH = 265;

  ctx.save();
  ctx.font = `800 32px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('BREATHING', boxX + 28, boxY - 22);

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.fillStyle = 'rgba(16, 12, 9, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle horizontal gridlines inside wave monitor
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.lineWidth = 1.5;
  for (const gy of [boxY + 66, boxY + boxH / 2, boxY + boxH - 66]) {
    ctx.beginPath();
    ctx.moveTo(boxX + 20, gy);
    ctx.lineTo(boxX + boxW - 20, gy);
    ctx.stroke();
  }

  // Glowing golden sinusoidal breathing waveform that slows & flattens toward right
  const midY = boxY + boxH / 2;
  const startX = boxX + 36;
  const endX = boxX + boxW - 44;
  const waveSpan = endX - startX;

  ctx.beginPath();
  let tipX = endX;
  let tipY = midY;
  const steps = 140;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const wx = startX + u * waveSpan;
    // Left shows earlier healthy amplitude; right shows slowing/flattening amplitude
    const localFlat = clamp(slowdown * 1.15 * (0.35 + 0.65 * u), 0, 0.94);
    const localAmp = 76 * (1 - localFlat);
    const freq = lerp(3.2, 1.45, slowdown);
    const wy = midY - Math.sin(u * Math.PI * 2 * freq - time * lerp(4.2, 1.3, slowdown)) * localAmp;
    if (i === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
    if (i === steps) {
      tipX = wx;
      tipY = wy;
    }
  }

  const waveGrad = ctx.createLinearGradient(startX, 0, endX, 0);
  waveGrad.addColorStop(0, 'rgba(246, 196, 83, 0.15)');
  waveGrad.addColorStop(0.25, 'rgba(246, 196, 83, 0.85)');
  waveGrad.addColorStop(1, slowdown > 0.72 ? '#e06c5a' : '#f6c453');

  ctx.shadowColor = slowdown > 0.72 ? 'rgba(224, 108, 90, 0.75)' : 'rgba(246, 196, 83, 0.75)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = waveGrad;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Leading glowing dot at right tip of oscilloscope trace
  ctx.beginPath();
  ctx.arc(tipX, tipY, 12, 0, Math.PI * 2);
  ctx.fillStyle = slowdown > 0.72 ? '#ff8573' : '#ffd875';
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 6. BEAT 6: HANGING CALENDAR FLIPPING RAPIDLY (YEAR 1 -> YEAR 10) + GLASSES
// ---------------------------------------------------------------------------
export function drawHangingCalendarScene(ctx, opts = {}) {
  const { progress = 0, time = 0 } = opts;

  // Warm dark mahogany vignette backdrop + counter ledge at bottom (matches frame_07!)
  const bg = ctx.createRadialGradient(540, 880, 120, 540, 960, 1050);
  bg.addColorStop(0, '#362316');
  bg.addColorStop(0.65, '#1d130d');
  bg.addColorStop(1, '#0f0a07');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle vertical wood wall plank seams
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 3;
  for (let wx = 135; wx < 1080; wx += 270) {
    ctx.beginPath();
    ctx.moveTo(wx, 0);
    ctx.lineTo(wx, 1740);
    ctx.stroke();
  }

  // Rapidly advancing year counter (YEAR 1 -> YEAR 10)
  const exactYear = 1 + clamp(progress * 1.08, 0, 1) * 9;
  const yearNum = Math.min(10, Math.max(1, Math.floor(exactYear)));
  const flipFrac = exactYear - Math.floor(exactYear);

  const calX = 74;
  const calY = 515;
  const calW = 932;
  const calH = 965;

  // Hanging wire & wall nail above calendar
  ctx.beginPath();
  ctx.moveTo(310, calY + 12);
  ctx.lineTo(540, calY - 92);
  ctx.lineTo(770, calY + 12);
  ctx.strokeStyle = '#6c6259';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(540, calY - 92, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#a89c90';
  ctx.fill();

  // Calendar drop shadow & stacked paper thickness
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, calX, calY, calW, calH, 16);
  ctx.fillStyle = '#dfd4c0';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, calX, calY - 8, calW, calH, 16);
  ctx.fillStyle = '#f5ede0';
  ctx.fill();

  // Dark burgundy-mahogany spiral header bar (`YEAR` on left, `1..10` on right)
  drawRoundedRect(ctx, calX, calY - 8, calW, 92, 14);
  ctx.fillStyle = '#381c14';
  ctx.fill();

  // Spiral binding rings
  for (let rx = calX + 190; rx <= calX + calW - 190; rx += 110) {
    drawRoundedRect(ctx, rx - 6, calY - 30, 12, 48, 5);
    ctx.fillStyle = '#1b1715';
    ctx.fill();
    ctx.strokeStyle = '#736a63';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.font = `800 32px 'Inter', sans-serif`;
  ctx.fillStyle = '#cbb8a6';
  ctx.textAlign = 'left';
  ctx.fillText('Y E A R', calX + 44, calY + 46);

  ctx.font = `900 54px 'Inter', sans-serif`;
  ctx.fillStyle = '#f6c453';
  ctx.textAlign = 'right';
  ctx.fillText(String(yearNum), calX + calW - 46, calY + 52);

  // Day-of-week header (`M  T  W  T  F  S  S`)
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const gridLeft = calX + 26;
  const gridTop = calY + 148;
  const colW = (calW - 52) / 7;
  const rowH = 152;

  ctx.font = `800 28px 'Inter', sans-serif`;
  ctx.fillStyle = '#5a4a3c';
  ctx.textAlign = 'center';
  days.forEach((d, idx) => {
    ctx.fillText(d, gridLeft + colW * (idx + 0.5), gridTop - 24);
  });

  // 35 calendar cells filling with tilted mini beer icons
  const filledCells =
    yearNum === 1 ? Math.min(35, Math.floor(4 + flipFrac * 38)) : 35;

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      const idx = r * 7 + c;
      const cx = gridLeft + c * colW;
      const cy = gridTop + r * rowH;

      ctx.strokeStyle = '#d7cab4';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, colW, rowH);

      // Day number top-left
      ctx.font = `700 22px 'Inter', sans-serif`;
      ctx.fillStyle = '#7b6b5b';
      ctx.textAlign = 'left';
      ctx.fillText(String(idx + 1), cx + 10, cy + 26);

      if (idx < filledCells) {
        // Warm circular stamp halo + tilted vector mini beer mug icon (matches frame_07!)
        ctx.save();
        ctx.translate(cx + colW * 0.52, cy + rowH * 0.56);
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(235, 178, 86, 0.22)';
        ctx.fill();

        const tiltDir = ((idx + yearNum) % 2 === 0 ? 1 : -1) * 0.08;
        ctx.rotate(tiltDir);

        // Mini beer tumbler
        ctx.beginPath();
        ctx.moveTo(-22, -26);
        ctx.lineTo(22, -26);
        ctx.lineTo(16, 32);
        ctx.lineTo(-16, 32);
        ctx.closePath();
        ctx.fillStyle = '#e7a43b';
        ctx.fill();
        ctx.strokeStyle = '#7c4c18';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Mini foam cap
        drawRoundedRect(ctx, -24, -36, 48, 13, 6);
        ctx.fillStyle = '#fff9ec';
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Animated flipping page sheet folding upward at top of calendar!
  if (yearNum < 10 && flipFrac > 0.05) {
    const foldScaleY = Math.cos(flipFrac * Math.PI);
    if (Math.abs(foldScaleY) > 0.04) {
      ctx.save();
      ctx.translate(calX + calW / 2, calY + 84);
      ctx.scale(1, foldScaleY);
      ctx.globalAlpha = clamp(1 - Math.abs(flipFrac - 0.5) * 0.5, 0.35, 0.92);

      drawRoundedRect(ctx, -calW / 2 + 4, 0, calW - 8, 220, 10);
      const pageGrad = ctx.createLinearGradient(0, 0, 0, 220);
      pageGrad.addColorStop(0, '#cfc2ac');
      pageGrad.addColorStop(1, '#eee4d2');
      ctx.fillStyle = pageGrad;
      ctx.fill();

      // Subtle motion lines on flipping sheet
      ctx.fillStyle = 'rgba(218, 158, 56, 0.45)';
      for (let c = 0; c < 7; c++) {
        const bx = -calW / 2 + 54 + c * colW;
        ctx.fillRect(bx, 42, 46, 120);
      }
      ctx.restore();
    }
  }

  // Mahogany counter surface at bottom with lined-up foaming pint glasses
  const counterY = 1742;
  const cGrad = ctx.createLinearGradient(0, counterY, 0, 1920);
  cGrad.addColorStop(0, '#5a3a26');
  cGrad.addColorStop(0.22, '#3d2518');
  cGrad.addColorStop(1, '#1d110b');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, counterY, 1080, 180);
  ctx.fillStyle = '#785036';
  ctx.fillRect(0, counterY, 1080, 7);

  // Tall foaming glasses lining up along counter
  drawBeerGlass(ctx, { x: 280, y: counterY + 54, scale: 1.32, fillLevel: 0.86, time });
  drawBeerGlass(ctx, { x: 798, y: counterY + 54, scale: 1.32, fillLevel: 0.86, time: time + 1.3 });
  drawBeerGlass(ctx, { x: 540, y: counterY + 58, scale: 1.56, fillLevel: 0.88, time: time + 0.6 });
}

// ---------------------------------------------------------------------------
// 7. BEAT 7: POROUS YELLOW/GREEN DRYING SPONGE WITH WATER DROPLETS
// ---------------------------------------------------------------------------
export function drawDryingSponge(ctx, opts = {}) {
  const { x = 540, y = 1360, dryProgress = 0, alpha = 1, time = 0 } = opts;
  if (alpha <= 0.01) return;

  const p = clamp(dryProgress, 0, 1);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  // Original full-size sponge dashed outline so viewer sees how much it dried & shrank!
  const fullW = 420;
  const fullH = 215;
  ctx.save();
  drawRoundedRect(ctx, -fullW / 2, -fullH / 2, fullW, fullH, 28);
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = `rgba(246, 196, 83, ${0.55 * p})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Falling moisture droplets squeezing downward out of drying sponge
  for (let i = 0; i < 11; i++) {
    const seed = hash11(i * 23.1);
    const cycle = (p * 2.4 + seed) % 1;
    const dropVis = smoothstep(0.03, 0.2, p) * (1 - smoothstep(0.88, 1.0, p)) * (1 - cycle * 0.7);
    if (dropVis <= 0.02) continue;

    const dx = (hash11(i * 41.7) - 0.5) * 310 * (1 - p * 0.25);
    const dy = fullH * 0.36 + cycle * 230;
    const dr = 7 + hash11(i * 11.3) * 5;

    ctx.save();
    ctx.translate(dx, dy);
    ctx.globalAlpha *= dropVis;
    ctx.beginPath();
    ctx.moveTo(0, -dr * 1.6);
    ctx.bezierCurveTo(dr * 1.2, -dr * 0.2, dr * 1.1, dr, 0, dr);
    ctx.bezierCurveTo(-dr * 1.1, dr, -dr * 1.2, -dr * 0.2, 0, -dr * 1.6);
    ctx.closePath();
    ctx.fillStyle = '#6fc0ff';
    ctx.fill();
    ctx.restore();
  }

  // Shrinking, pinched, drying 2.5D sponge body (shrinks downward & inward)
  const sx = lerp(1.0, 0.68, easeInOutCubic(p));
  const sy = lerp(1.0, 0.62, easeInOutCubic(p));
  const sinkY = p * 34;

  ctx.save();
  ctx.translate(0, sinkY);
  ctx.scale(sx, sy);

  const pinch = p * 26; // concave pinched waist as sponge dries out

  function traceSpongeTop(offY = 0) {
    const hw = fullW / 2;
    const hh = (fullH - 38) / 2;
    ctx.beginPath();
    ctx.moveTo(-hw, -hh + offY);
    ctx.quadraticCurveTo(0, -hh + pinch + offY, hw, -hh + offY);
    ctx.quadraticCurveTo(hw - pinch * 0.7, offY, hw, hh + offY);
    ctx.quadraticCurveTo(0, hh - pinch + offY, -hw, hh + offY);
    ctx.quadraticCurveTo(-hw + pinch * 0.7, offY, -hw, -hh + offY);
    ctx.closePath();
  }

  // 2.5D Extruded lower side wall of sponge + green scrub layer band
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 16;
  traceSpongeTop(38);
  ctx.fillStyle = lerpColor('#9b7e1e', '#6f5c24', p);
  ctx.fill();
  ctx.restore();

  // Green scrub-pad top/accent rim layer
  traceSpongeTop(14);
  ctx.fillStyle = lerpColor('#4b8c42', '#3d6138', p);
  ctx.fill();

  // Porous yellow cellulose main face
  traceSpongeTop(0);
  const spGrad = ctx.createRadialGradient(-30, -25, 18, 0, 0, 240);
  spGrad.addColorStop(0, lerpColor('#f8dc5c', '#cbb365', p));
  spGrad.addColorStop(0.7, lerpColor('#dfb938', '#a68f48', p));
  spGrad.addColorStop(1, lerpColor('#b59022', '#7d6a33', p));
  ctx.fillStyle = spGrad;
  ctx.fill();
  ctx.strokeStyle = lerpColor('#8c6c14', '#5c4d23', p);
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Detailed organic sponge pores
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 38; i++) {
    const px = (hash11(i * 17.3) - 0.5) * (fullW - 44);
    const py = (hash11(i * 29.9) - 0.5) * (fullH - 70);
    const pr = 6 + hash11(i * 7.7) * 14;
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.72, hash11(i) * Math.PI, 0, Math.PI * 2);
    ctx.fillStyle = lerpColor('#9e7c18', '#5e4e22', p);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();

  // Crisp label below sponge
  ctx.font = `800 26px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 245, 228, 0.85)';
  ctx.fillText('DRYING SPONGE EFFECT — VOLUME LOSS', 0, fullH / 2 + 64);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 8. BEAT 8: 36,678 ADULTS COUNTER GRID -> 1 UNIT vs. 2 UNITS (+2 YEARS)
// ---------------------------------------------------------------------------
export function drawBiobankStudyScene(ctx, opts = {}) {
  const { progress = 0, time = 0 } = opts;

  // Deep documentary dark background
  ctx.fillStyle = '#0e0b09';
  ctx.fillRect(0, 0, 1080, 1920);

  const comparePhase = smoothstep(0.36, 0.5, progress);
  const gridDim = lerp(1.0, 0.22, comparePhase);

  // 6x10 Background Grid of Head/Brain X-Ray Subject Tiles (matches frame_09 & frame_10!)
  const cols = 6;
  const rows = 10;
  const cellW = 1080 / cols;
  const cellH = 174;
  const startY = 140;

  const counterP = easeOutCubic(clamp(progress / 0.36, 0, 1));
  const currentCount = Math.round(counterP * 36678);

  ctx.save();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const gx = c * cellW;
      const gy = startY + r * cellH;

      const tileSeed = hash11(idx * 19.7);
      const activePulse =
        tileSeed < counterP * 0.85
          ? 0.22 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.8 + idx * 1.9), 3)
          : 0.08;
      const tileAlpha = activePulse * gridDim;

      // Grid cell frame
      ctx.strokeStyle = `rgba(255, 235, 210, ${0.07 * gridDim + tileAlpha * 0.22})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx + 3, gy + 3, cellW - 6, cellH - 6);

      if (tileAlpha > 0.03) {
        ctx.save();
        ctx.translate(gx + cellW * 0.5, gy + cellH * 0.54);
        ctx.globalAlpha = clamp(tileAlpha, 0, 0.92);

        // Stylized profile head + mini brain silhouette inside tile
        ctx.beginPath();
        ctx.arc(-4, -14, 42, Math.PI * 0.65, Math.PI * 2.05);
        ctx.lineTo(44, -2);
        ctx.lineTo(36, 8);
        ctx.lineTo(38, 28);
        ctx.lineTo(14, 34);
        ctx.lineTo(12, 56);
        ctx.lineTo(-26, 56);
        ctx.closePath();
        ctx.fillStyle = '#8b857e';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Mini brain oval inside tile head
        ctx.beginPath();
        ctx.ellipse(-4, -16, 28, 21, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#3b3734';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-2, -16, 12, Math.PI, 0);
        ctx.strokeStyle = '#cfd8e3';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();
      }
    }
  }
  ctx.restore();

  // PHASE A: Rapid 0 -> 36,678 ADULTS Counter Overlay
  if (comparePhase < 0.99) {
    ctx.save();
    ctx.globalAlpha = 1 - comparePhase;

    const vignette = ctx.createRadialGradient(540, 960, 80, 540, 960, 520);
    vignette.addColorStop(0, 'rgba(14, 11, 9, 0.88)');
    vignette.addColorStop(1, 'rgba(14, 11, 9, 0)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 520, 1080, 880);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 176px 'Inter', sans-serif`;
    ctx.fillStyle = '#f8f1e5';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 28;
    ctx.fillText(currentCount.toLocaleString('en-US'), 540, 945);

    ctx.font = `800 44px 'Inter', sans-serif`;
    ctx.fillStyle = '#b9ab99';
    ctx.fillText('A D U L T S', 540, 1095);

    ctx.font = `700 26px 'Inter', sans-serif`;
    ctx.fillStyle = '#f6c453';
    ctx.fillText('UK BIOBANK MRI STUDY (2022)', 540, 1165);
    ctx.restore();
  }

  // PHASE B: Clean Side-by-Side Comparison: 1 UNIT (Half Beer) vs. 2 UNITS (Full Pint + +2 YEARS)
  if (comparePhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = comparePhase;

    const leftX = 278;
    const rightX = 802;
    const glassBaseY = 885;
    const brainY = 1145;

    const shrinkAnim = smoothstep(0.41, 0.54, progress);

    // LEFT COLUMN: 1 UNIT (Half Beer + Healthy Brain)
    drawBeerGlass(ctx, {
      x: leftX,
      y: glassBaseY,
      scale: 1.05,
      fillLevel: 0.46, // Half beer
      time,
    });

    ctx.textAlign = 'center';
    ctx.font = `900 34px 'Inter', sans-serif`;
    ctx.fillStyle = '#fdf8ef';
    ctx.fillText('1 UNIT', leftX, glassBaseY + 54);
    ctx.font = `600 22px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 245, 230, 0.68)';
    ctx.fillText('HALF A BEER / DAY', leftX, glassBaseY + 88);

    drawAnatomicalBrain(ctx, {
      x: leftX,
      y: brainY,
      scale: 1.38,
      showSkull: false,
      showSubcortical: false,
      time,
    });

    ctx.font = `800 68px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 248, 238, 0.72)';
    ctx.fillText('+0.5', leftX, 1435);
    ctx.font = `700 24px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 248, 238, 0.55)';
    ctx.fillText('YRS AGING', leftX, 1492);

    // Center jump arrow (`->`)
    const arrowPop = easeOutBack(smoothstep(0.48, 0.68, progress));
    if (arrowPop > 0.01) {
      ctx.save();
      ctx.translate(540, glassBaseY - 95);
      ctx.scale(arrowPop, arrowPop);
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(32, 0);
      ctx.moveTo(14, -18);
      ctx.lineTo(34, 0);
      ctx.lineTo(14, 18);
      ctx.stroke();
      ctx.restore();
    }

    // RIGHT COLUMN: 2 UNITS (Full Pint + Shrunken Brain inside Dashed Healthy Outline + +2 YEARS)
    drawBeerGlass(ctx, {
      x: rightX,
      y: glassBaseY,
      scale: 1.24,
      fillLevel: 0.88, // Full foaming pint
      time: time + 0.9,
    });

    ctx.font = `900 34px 'Inter', sans-serif`;
    ctx.fillStyle = '#f6c453';
    ctx.fillText('2 UNITS', rightX, glassBaseY + 54);
    ctx.font = `600 22px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(246, 196, 83, 0.85)';
    ctx.fillText('FULL PINT / DAY', rightX, glassBaseY + 88);

    drawAnatomicalBrain(ctx, {
      x: rightX,
      y: brainY,
      scale: 1.38,
      showSkull: false,
      showSubcortical: false,
      frontalShrink: shrinkAnim * 0.92,
      globalShrink: shrinkAnim * 0.85,
      dim1: shrinkAnim * 0.55,
      showOriginalOutline: true,
      outlineColor: 'rgba(255, 255, 255, 0.82)',
      time,
    });

    // Bold +2 YEARS highlight callout
    const twoPop = easeOutBack(smoothstep(0.56, 0.76, progress));
    ctx.save();
    ctx.translate(rightX, 1435);
    ctx.scale(lerp(0.85, 1.0, twoPop), lerp(0.85, 1.0, twoPop));
    ctx.shadowColor = 'rgba(246, 196, 83, 0.45)';
    ctx.shadowBlur = 22;
    ctx.font = `900 116px 'Inter', sans-serif`;
    ctx.fillStyle = '#f6c453';
    ctx.fillText('+2', 0, 0);
    ctx.shadowBlur = 0;
    ctx.font = `800 30px 'Inter', sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('YEARS BRAIN AGING', 0, 72);
    ctx.restore();

    // Citation pill at bottom (matches frame_10!)
    drawRoundedRect(ctx, 74, 1748, 932, 66, 20);
    ctx.fillStyle = 'rgba(18, 15, 13, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `500 24px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 248, 240, 0.78)';
    ctx.fillText(
      'UK Biobank, 36,678 adults · Daviet et al., Nature Communications 2022',
      540,
      1782
    );

    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// 9. BEAT 9: DAY 1 -> DAY 14 RECOVERY TRACKER & "WON BACK" CALLOUT
// ---------------------------------------------------------------------------
export function drawRecoveryTrackerOverlay(ctx, opts = {}) {
  const { progress = 0, pfcX = 720, pfcY = 740, alpha = 1 } = opts;
  if (alpha <= 0.01) return;

  const p = clamp(progress, 0, 1);
  const dayNum = Math.min(14, Math.max(1, Math.round(lerp(1, 14, p))));

  ctx.save();
  ctx.globalAlpha *= alpha;

  // "WON BACK" emerald badge linked to recovering Prefrontal Cortex
  const badgeVis = smoothstep(0.25, 0.48, p);
  if (badgeVis > 0.01) {
    ctx.save();
    ctx.globalAlpha *= badgeVis;

    const bx = pfcX + 55;
    const by = pfcY - 175;

    ctx.beginPath();
    ctx.moveTo(pfcX - 18, pfcY - 35);
    ctx.lineTo(bx - 30, by + 26);
    ctx.strokeStyle = '#92eb8d';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pfcX - 18, pfcY - 35, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#92eb8d';
    ctx.fill();

    drawRoundedRect(ctx, bx - 115, by - 26, 230, 52, 16);
    ctx.fillStyle = 'rgba(22, 46, 26, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#92eb8d';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = `800 24px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#a8f7a3';
    ctx.fillText('VOLUME WON BACK', bx, by + 1);
    ctx.restore();
  }

  // DAY 1 -> DAY 14 counter + 14 green dots + green progress bar at bottom (matches frame_11!)
  const baseY = 1585;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.font = `800 54px 'Inter', sans-serif`;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#140e0a';
  ctx.lineWidth = 8;
  ctx.strokeText('D A Y', 355, baseY);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('D A Y', 355, baseY);

  ctx.font = `900 176px 'Inter', sans-serif`;
  ctx.lineWidth = 11;
  ctx.strokeText(String(dayNum), 575, baseY + 14);
  ctx.fillStyle = '#fdf8ef';
  ctx.fillText(String(dayNum), 575, baseY + 14);

  // Smooth emerald progress bar + 14 day dots
  const barW = 740;
  const barX = 540 - barW / 2;
  const dotsY = baseY + 88;

  drawRoundedRect(ctx, barX, dotsY - 36, barW, 14, 7);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();

  const fillW = Math.max(14, barW * (dayNum / 14));
  const greenGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  greenGrad.addColorStop(0, '#62d46e');
  greenGrad.addColorStop(1, '#a9f59f');
  drawRoundedRect(ctx, barX, dotsY - 36, fillW, 14, 7);
  ctx.fillStyle = greenGrad;
  ctx.fill();

  for (let i = 1; i <= 14; i++) {
    const dx = barX + ((i - 1) / 13) * barW;
    const active = i <= dayNum;
    ctx.beginPath();
    ctx.arc(dx, dotsY + 6, active ? 13 : 10, 0, Math.PI * 2);
    if (active) {
      ctx.fillStyle = '#94ea8e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  ctx.font = `500 26px 'Inter', sans-serif`;
  ctx.fillStyle = 'rgba(255, 248, 240, 0.85)';
  ctx.fillText('van Eijk et al., 2013: 14 days off alcohol', 540, dotsY + 62);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 10. BEAT 10: SHARE CHAT CARD ("one more round?") & FOREGROUND HAND TAPPING FOLLOW
// ---------------------------------------------------------------------------
export function drawOutroShareAndFollow(ctx, opts = {}) {
  const { progress = 0, time = 0 } = opts;

  // Phase A (0.0 -> 0.54): Dark glass chat card ("one more round?" + embedded video preview) slides up
  // Phase B (0.46 -> 1.0): Smartphone profile card + 2.5D hand tapping "Follow" -> "Following"
  const chatEnter = easeOutCubic(smoothstep(0.0, 0.22, progress));
  const followPhase = smoothstep(0.46, 0.62, progress);

  // CHAT MESSAGE OVERLAY CARD (matches frame_12!)
  if (followPhase < 0.99) {
    ctx.save();
    const chatY = lerp(1940, 965, chatEnter) - followPhase * 120;
    ctx.globalAlpha = chatEnter * (1 - followPhase);

    const cardW = 780;
    const cardH = 880;
    const cardX = 540 - cardW / 2;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 36;
    drawRoundedRect(ctx, cardX, chatY, cardW, cardH, 42);
    ctx.fillStyle = 'rgba(24, 18, 14, 0.84)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header: `<   Dan  (● online)`
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cardX + 64, chatY + 66);
    ctx.lineTo(cardX + 46, chatY + 82);
    ctx.lineTo(cardX + 64, chatY + 98);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `800 36px 'Inter', sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Dan', cardX + 215, chatY + 76);

    ctx.beginPath();
    ctx.arc(cardX + 224, chatY + 112, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#6fe37d';
    ctx.fill();
    ctx.font = `500 22px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fillText('online', cardX + 240, chatY + 119);

    // Incoming bubble: "one more round?"
    drawRoundedRect(ctx, cardX + 54, chatY + 210, 445, 92, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.font = `500 34px 'Inter', sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText('one more round?', cardX + 88, chatY + 268);

    // Sent reply: Embedded explainer video preview card (+2 YEARS brain preview!)
    const prevSlide = easeOutBack(smoothstep(0.16, 0.36, progress));
    if (prevSlide > 0.01) {
      const pvW = 310;
      const pvH = 385;
      const pvX = cardX + cardW - pvW - 56;
      const pvY = chatY + 345 + (1 - prevSlide) * 60;

      ctx.save();
      ctx.globalAlpha *= clamp(prevSlide, 0, 1);
      drawRoundedRect(ctx, pvX, pvY, pvW, pvH, 26);
      ctx.fillStyle = '#18120e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 196, 83, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Play icon top right
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(pvX + pvW - 44, pvY + 28);
      ctx.lineTo(pvX + pvW - 24, pvY + 40);
      ctx.lineTo(pvX + pvW - 44, pvY + 52);
      ctx.closePath();
      ctx.fill();

      // Mini beer glasses + mini brains inside shared reel card
      drawBeerGlass(ctx, { x: pvX + 86, y: pvY + 158, scale: 0.36, fillLevel: 0.46, time });
      drawBeerGlass(ctx, { x: pvX + 224, y: pvY + 158, scale: 0.44, fillLevel: 0.88, time });
      drawAnatomicalBrain(ctx, {
        x: pvX + 86,
        y: pvY + 235,
        scale: 0.36,
        showSkull: false,
        showSubcortical: false,
      });
      drawAnatomicalBrain(ctx, {
        x: pvX + 224,
        y: pvY + 235,
        scale: 0.33,
        showSkull: false,
        showSubcortical: false,
        frontalShrink: 0.9,
        showOriginalOutline: true,
      });

      ctx.textAlign = 'center';
      ctx.font = `900 42px 'Inter', sans-serif`;
      ctx.fillStyle = '#f6c453';
      ctx.fillText('+2 YEARS', pvX + pvW / 2, pvY + 338);

      ctx.textAlign = 'right';
      ctx.font = `500 22px 'Inter', sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillText('Seen', pvX + pvW - 6, pvY + pvH + 34);
      ctx.restore();
    }

    // Typing indicator bubble (`• • •`)
    drawRoundedRect(ctx, cardX + 54, chatY + 762, 148, 68, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fill();
    for (let d = 0; d < 3; d++) {
      const bounce = Math.sin(time * 6 - d * 0.8) * 5;
      ctx.beginPath();
      ctx.arc(cardX + 96 + d * 32, chatY + 796 + bounce, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fill();
    }

    ctx.restore();
  }

  // PHASE B: CLEAN PROFILE CARD + FOREGROUND HAND TAPPING "FOLLOW" (matches frame_13!)
  if (followPhase > 0.01) {
    ctx.save();
    const phoneSlide = easeOutCubic(followPhase);
    const phoneW = 556;
    const phoneH = 1090;
    const phoneX = 565 - phoneW / 2;
    const phoneY = lerp(1920, 575, phoneSlide);

    // Tap timing: finger presses Follow button at progress ~0.76
    const tapApproach = smoothstep(0.6, 0.76, progress);
    const tapRelease = smoothstep(0.78, 0.94, progress);
    const isFollowed = progress >= 0.77;
    const btnPressScale = 1 - 0.06 * Math.sin(clamp((progress - 0.72) / 0.1, 0, 1) * Math.PI);

    // Smartphone metallic bezel & shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 20;
    drawRoundedRect(ctx, phoneX - 10, phoneY - 10, phoneW + 20, phoneH + 20, 74);
    const bezelGrad = ctx.createLinearGradient(phoneX, phoneY, phoneX + phoneW, phoneY + phoneH);
    bezelGrad.addColorStop(0, '#c6c9ce');
    bezelGrad.addColorStop(0.5, '#6e737b');
    bezelGrad.addColorStop(1, '#adb2b9');
    ctx.fillStyle = bezelGrad;
    ctx.fill();
    ctx.restore();

    // OLED dark screen
    drawRoundedRect(ctx, phoneX, phoneY, phoneW, phoneH, 64);
    ctx.fillStyle = '#090a0c';
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Top dynamic island + profile handle bar
    drawRoundedRect(ctx, phoneX + phoneW / 2 - 72, phoneY + 22, 144, 34, 17);
    ctx.fillStyle = '#000000';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `800 30px 'Inter', sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('<  brainscience.lab', phoneX + 34, phoneY + 114);

    // Avatar with mini brain icon + stats row
    ctx.beginPath();
    ctx.arc(phoneX + 92, phoneY + 195, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#1f232b';
    ctx.fill();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    ctx.stroke();
    drawAnatomicalBrain(ctx, {
      x: phoneX + 92,
      y: phoneY + 196,
      scale: 0.22,
      showSkull: false,
      showSubcortical: false,
    });

    const stats = [
      { n: '142', l: 'posts', dx: 225 },
      { n: isFollowed ? '84.2K' : '84.1K', l: 'followers', dx: 345 },
      { n: '96', l: 'following', dx: 470 },
    ];
    ctx.textAlign = 'center';
    for (const s of stats) {
      ctx.font = `800 24px 'Inter', sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(s.n, phoneX + s.dx, phoneY + 188);
      ctx.font = `500 18px 'Inter', sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillText(s.l, phoneX + s.dx, phoneY + 214);
    }

    // Bio lines
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, phoneX + 40, phoneY + 268, 185, 14, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    drawRoundedRect(ctx, phoneX + 40, phoneY + 296, 365, 12, 6);
    ctx.fill();
    drawRoundedRect(ctx, phoneX + 40, phoneY + 320, 285, 12, 6);
    ctx.fill();

    // FOLLOW / FOLLOWING BUTTON + Message button
    const btnX = phoneX + 40;
    const btnY = phoneY + 368;
    const btnW = 228;
    const btnH = 60;

    ctx.save();
    ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
    ctx.scale(btnPressScale, btnPressScale);
    drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, 14);
    ctx.fillStyle = isFollowed ? '#23272f' : '#2d7ff9';
    ctx.fill();
    if (isFollowed) {
      ctx.strokeStyle = 'rgba(246, 196, 83, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    ctx.font = `800 24px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(isFollowed ? 'Following  ✓' : 'Follow', 0, 1);
    ctx.restore();

    // Tap golden ripple ring when Follow is tapped
    if (progress > 0.75 && progress < 0.96) {
      const rip = clamp((progress - 0.75) / 0.2, 0, 1);
      ctx.beginPath();
      ctx.arc(btnX + btnW / 2, btnY + btnH / 2, 24 + rip * 78, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(246, 196, 83, ${(1 - rip) * 0.85})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Message button
    drawRoundedRect(ctx, btnX + 244, btnY, 228, btnH, 14);
    ctx.fillStyle = '#23272f';
    ctx.fill();
    ctx.font = `700 23px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Message', btnX + 244 + 114, btnY + btnH / 2 + 1);

    // 3x2 Thumbnail grid of brain-science shorts at bottom of profile
    const gridY = phoneY + 478;
    const tileW = (phoneW - 12) / 3;
    const tileH = 248;
    for (let gr = 0; gr < 2; gr++) {
      for (let gc = 0; gc < 3; gc++) {
        const tx = phoneX + 4 + gc * (tileW + 2);
        const ty = gridY + gr * (tileH + 2);
        ctx.fillStyle = (gr + gc) % 2 === 0 ? '#182132' : '#231c26';
        ctx.fillRect(tx, ty, tileW, tileH);

        drawAnatomicalBrain(ctx, {
          x: tx + tileW / 2,
          y: ty + tileH / 2,
          scale: 0.36,
          showSkull: false,
          showSubcortical: false,
          highlight1: gc === 0 ? 0.6 : 0,
        });
      }
    }

    ctx.restore(); // end phone screen clip

    // 2.5D FOREGROUND HAND HOLDING PHONE + INDEX FINGER TAPPING "FOLLOW"
    ctx.save();
    // Four curled fingers gripping right edge of phone
    for (let f = 0; f < 4; f++) {
      const fy = phoneY + 530 + f * 114;
      const fw = 138 - f * 6;
      const fh = 102;
      const fx = phoneX + phoneW - 44;

      const fGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
      fGrad.addColorStop(0, '#e3a882');
      fGrad.addColorStop(1, '#a9704e');
      ctx.fillStyle = fGrad;
      drawRoundedRect(ctx, fx, fy, fw, fh, 46);
      ctx.fill();
      ctx.strokeStyle = '#6e432b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Palm / wrist rising from bottom-left foreground & index/thumb reaching up to tap Follow!
    const targetTapX = phoneX + 154;
    const targetTapY = phoneY + 402;
    const restTapX = phoneX + 265;
    const restTapY = phoneY + 785;

    const tapMix = tapApproach * (1 - tapRelease * 0.55);
    const tipX = lerp(restTapX, targetTapX, tapMix);
    const tipY = lerp(restTapY, targetTapY, tapMix);

    const baseHandX = phoneX - 36;
    const baseHandY = phoneY + 890;

    // Lower wrist/forearm silhouette
    ctx.beginPath();
    ctx.moveTo(baseHandX - 45, 1940);
    ctx.lineTo(baseHandX - 18, baseHandY - 120);
    ctx.quadraticCurveTo(baseHandX + 115, baseHandY - 140, baseHandX + 275, baseHandY + 40);
    ctx.lineTo(baseHandX + 245, 1940);
    ctx.closePath();
    const armGrad = ctx.createLinearGradient(baseHandX - 40, baseHandY, baseHandX + 270, 1920);
    armGrad.addColorStop(0, '#be815d');
    armGrad.addColorStop(1, '#7c4d33');
    ctx.fillStyle = armGrad;
    ctx.fill();

    // Articulated foreground tapping finger/thumb cylinder reaching tipX, tipY
    const ang = Math.atan2(tipY - baseHandY, tipX - (baseHandX + 42));
    const len = Math.hypot(tipX - (baseHandX + 42), tipY - baseHandY);

    ctx.save();
    ctx.translate(baseHandX + 42, baseHandY);
    ctx.rotate(ang);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    const fingerGrad = ctx.createLinearGradient(0, -44, 0, 44);
    fingerGrad.addColorStop(0, '#eab38f');
    fingerGrad.addColorStop(1, '#ad7250');
    ctx.fillStyle = fingerGrad;
    drawRoundedRect(ctx, -30, -44, len + 46, 88, 44);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#6e432b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Clean fingernail near tip
    drawRoundedRect(ctx, len - 32, -26, 52, 52, 20);
    ctx.fillStyle = '#f5d6c0';
    ctx.fill();

    ctx.restore();
    ctx.restore();
    ctx.restore();
  }
}
