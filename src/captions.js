// Top-third centered crisp white sans-serif captions (2-4 words per phrase, active-word color/box highlight)
// Driven strictly from captions.json extracted by faster-whisper.

import { clamp, lerp, easeOutBack, drawRoundedRect } from './math.js';

export function drawSyncedCaptions(ctx, captionsData, time) {
  if (!captionsData || !Array.isArray(captionsData.phrases)) return;

  // Locate active phrase at deterministic timestamp `time`
  let phrase = null;
  for (let i = 0; i < captionsData.phrases.length; i++) {
    const p = captionsData.phrases[i];
    const nextP = captionsData.phrases[i + 1];
    const naturalEnd = p.displayEnd ?? p.end + 0.18;
    const bridgedEnd =
      nextP && nextP.start - p.end < 0.34 ? nextP.start : Math.max(naturalEnd, p.end + 0.14);
    if (time >= p.start - 0.04 && time < bridgedEnd) {
      phrase = p;
      break;
    }
  }
  if (!phrase || !phrase.words || phrase.words.length === 0) return;

  // Active word index within phrase
  let activeIdx = 0;
  for (let i = 0; i < phrase.words.length; i++) {
    const w = phrase.words[i];
    if (time >= w.start - 0.03) {
      activeIdx = i;
    }
  }

  const enterT = clamp((time - (phrase.start - 0.04)) / 0.1, 0, 1);
  const phrasePop = lerp(0.96, 1.0, easeOutBack(enterT, 1.15));
  const alpha = clamp(enterT * 2.0, 0.28, 1);

  ctx.save();

  // Top-third safe zone (y = 248): stays well clear of top edge and never overlaps character heads
  const centerX = 540;
  const centerY = 248;
  const baseFontPx = 58;
  const spaceGap = 20;

  ctx.font = `800 ${baseFontPx}px 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;

  const metrics = phrase.words.map((w, idx) => {
    const cleanText = w.word.trim();
    const width = ctx.measureText(cleanText).width;
    const isActive = idx === activeIdx;
    const wordAge = isActive ? clamp((time - w.start) / 0.11, 0, 1) : 0;
    const wordScale = isActive ? lerp(1.0, 1.09, easeOutBack(wordAge, 1.65)) : 1.0;
    return {
      text: cleanText,
      width,
      isActive,
      isPast: activeIdx > idx,
      wordScale,
    };
  });

  const totalRawWidth =
    metrics.reduce((acc, m) => acc + m.width * (m.isActive ? 1.06 : 1.0), 0) +
    spaceGap * Math.max(0, metrics.length - 1);

  const maxSafeWidth = 890;
  const fitScale = totalRawWidth > maxSafeWidth ? maxSafeWidth / totalRawWidth : 1.0;

  ctx.translate(centerX, centerY);
  ctx.scale(phrasePop * fitScale, phrasePop * fitScale);
  ctx.globalAlpha = alpha;

  // Soft translucent dark glass pill behind phrase for crisp contrast over any background
  const padX = 34;
  const padY = 20;
  const pillW = totalRawWidth + padX * 2;
  const pillH = baseFontPx + padY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(18, 13, 10, 0.72)';
  drawRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  let cursorX = -totalRawWidth / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const m of metrics) {
    const slotW = m.width * (m.isActive ? 1.06 : 1.0);
    const wordCenterX = cursorX + slotW / 2;

    ctx.save();
    ctx.translate(wordCenterX, 0);
    ctx.scale(m.wordScale, m.wordScale);

    if (m.isActive) {
      // Crisp active-word highlight box + warm amber/gold highlight
      const hiPadX = 14;
      const hiPadY = 9;
      ctx.fillStyle = 'rgba(246, 196, 83, 0.22)';
      drawRoundedRect(
        ctx,
        -m.width / 2 - hiPadX,
        -baseFontPx / 2 - hiPadY,
        m.width + hiPadX * 2,
        baseFontPx + hiPadY * 2,
        14
      );
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 196, 83, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.shadowColor = 'rgba(246, 196, 83, 0.55)';
      ctx.shadowBlur = 16;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#110c09';
      ctx.lineWidth = 6.5;
      ctx.strokeText(m.text, 0, 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(m.text, 0, 2);

      // Subtle warm gold tint overlay on active text
      ctx.fillStyle = '#f6c453';
      ctx.fillText(m.text, 0, 2);
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 10;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#110c09';
      ctx.lineWidth = 5.5;
      ctx.strokeText(m.text, 0, 2);

      ctx.fillStyle = m.isPast ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.52)';
      ctx.fillText(m.text, 0, 2);
    }

    ctx.restore();
    cursorX += slotW + spaceGap;
  }

  ctx.restore();
}
