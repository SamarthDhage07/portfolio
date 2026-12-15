// Dark-theme Night Edition dual-plate CMYK + warm-chalk halftone renderer
// Uses batched Canvas 2D path construction with 'screen' composite overprint on #252628,
// cached base bitmap for smooth 60fps hover loupe inspection, and zero idle loops.

export interface HalftoneController {
  setResolve: (value: number) => void;
  setMotionEnabled: (enabled: boolean) => void;
  redraw: () => void;
  destroy: () => void;
}

const ANGLE_PRIMARY = Math.PI / 4; // 45 deg
const COS45 = Math.cos(ANGLE_PRIMARY);
const SIN45 = Math.sin(ANGLE_PRIMARY);

const ANGLE_SECONDARY = (75 * Math.PI) / 180; // 75 deg
const COS75 = Math.cos(ANGLE_SECONDARY);
const SIN75 = Math.sin(ANGLE_SECONDARY);

const PAPER_HEX = '#252628';
const INK_HEX = '#e0dcd3';
const PLATE_COLORS: Record<string, string> = {
  cyan: '#62bddb',
  magenta: '#e791ad',
  yellow: '#e4d265',
};

function dotGain(v: number): number {
  const clamped = Math.max(0, Math.min(1, v));
  return clamped + 0.85 * clamped * (1 - clamped);
}

// Procedural luminous forms on dark ground so bright dots screen clearly across #252628 paper
function drawProceduralPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: string,
  variant: string,
): void {
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#1d1e20');
  bgGrad.addColorStop(1, '#3b3d42');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  if (seed === 'patient-tap') {
    const cx = w * 0.56;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);

    for (let ring = 4; ring >= 1; ring--) {
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * (0.14 + ring * 0.1), 0, Math.PI * 2);
      ctx.strokeStyle = ring % 2 === 0 ? '#e6e2d8' : '#9c988f';
      ctx.lineWidth = Math.max(2.5, minDim * 0.036);
      ctx.stroke();
    }

    const cardW = w * 0.36;
    const cardH = h * 0.54;
    ctx.save();
    ctx.translate(w * 0.28, h * 0.5);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#ece8df';
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
    ctx.fillStyle = '#252628';
    ctx.fillRect(-cardW * 0.36, -cardH * 0.25, cardW * 0.26, cardH * 0.28);
    ctx.fillStyle = '#5c5b58';
    ctx.fillRect(-cardW * 0.36, cardH * 0.14, cardW * 0.65, cardH * 0.09);
    ctx.restore();

    if (variant === 'diagram') {
      ctx.fillStyle = '#d8d4cb';
      ctx.fillRect(w * 0.62, h * 0.2, w * 0.28, h * 0.6);
      ctx.fillStyle = '#252628';
      ctx.fillRect(w * 0.66, h * 0.28, w * 0.2, h * 0.14);
      ctx.fillRect(w * 0.66, h * 0.48, w * 0.2, h * 0.22);
    }
  } else if (seed === 'margadarshak') {
    const cols = 7;
    const colW = w / (cols + 2);
    for (let i = 0; i < cols; i++) {
      const ratio = 0.28 + 0.52 * Math.abs(Math.sin((i + 1) * 0.72));
      const barH = h * ratio;
      const x = colW * (i + 1);
      const y = h * 0.85 - barH;
      ctx.fillStyle = i % 2 === 0 ? '#ebe7de' : '#99958d';
      ctx.fillRect(x, y, colW * 0.72, barH);
    }

    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.62, Math.min(w, h) * 0.34, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2.5, Math.min(w, h) * 0.042);
    ctx.stroke();

    if (variant === 'diagram' || variant === 'detail') {
      ctx.beginPath();
      ctx.arc(w * 0.24, h * 0.3, Math.min(w, h) * 0.11, 0, Math.PI * 2);
      ctx.arc(w * 0.76, h * 0.3, Math.min(w, h) * 0.11, 0, Math.PI * 2);
      ctx.fillStyle = '#f2eee5';
      ctx.fill();
    }
  } else {
    const midY = h * 0.52;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) {
      const t = x / w;
      const wave = Math.sin(t * Math.PI * 3.1) * h * 0.2 + Math.cos(t * Math.PI * 6.4) * h * 0.08;
      ctx.lineTo(x, midY + wave);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = '#b4b0a7';
    ctx.fill();

    const bars = 9;
    for (let b = 0; b < bars; b++) {
      const bx = w * (0.1 + (b / (bars - 1)) * 0.8);
      const bh = h * (0.14 + 0.28 * Math.abs(Math.cos(b * 0.95)));
      const by = h * 0.45 - bh * 0.5 + Math.sin(b * 1.1) * h * 0.1;
      ctx.fillStyle = b % 2 === 0 ? '#f0ece3' : '#858179';
      ctx.fillRect(bx - w * 0.018, by, w * 0.036, bh);
    }
  }
}

function drawBatchedPlate(
  targetCtx: CanvasRenderingContext2D,
  sampleData: Uint8ClampedArray,
  sampleW: number,
  sampleH: number,
  destW: number,
  destH: number,
  step: number,
  cosA: number,
  sinA: number,
  color: string,
  resolve: number,
  intensityScale: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): void {
  const corners = [
    [minX, minY],
    [maxX, minY],
    [minX, maxY],
    [maxX, maxY],
  ];
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;

  for (let i = 0; i < 4; i++) {
    const cx = corners[i][0];
    const cy = corners[i][1];
    const u = cx * cosA + cy * sinA;
    const v = -cx * sinA + cy * cosA;
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }

  const startU = Math.floor(minU / step) * step;
  const startV = Math.floor(minV / step) * step;
  const revealBias = 0.28 + resolve * 0.72;
  const yCutoff = resolve * 1.16 + 0.08;

  targetCtx.save();
  targetCtx.globalCompositeOperation = 'screen';
  targetCtx.fillStyle = color;
  targetCtx.beginPath();

  for (let u = startU; u <= maxU + step; u += step) {
    for (let v = startV; v <= maxV + step; v += step) {
      const px = u * cosA - v * sinA;
      const py = u * sinA + v * cosA;

      if (px < minX - step || py < minY - step || px > maxX + step || py > maxY + step) {
        continue;
      }

      if (py / destH > yCutoff) {
        continue;
      }

      const sx = Math.max(0, Math.min(sampleW - 1, Math.round((px / destW) * (sampleW - 1))));
      const sy = Math.max(0, Math.min(sampleH - 1, Math.round((py / destH) * (sampleH - 1))));
      const idx = (sy * sampleW + sx) * 4;
      const luma = (0.299 * sampleData[idx] + 0.587 * sampleData[idx + 1] + 0.114 * sampleData[idx + 2]) / 255;

      // On dark ground (#252628), highlight luma produces glowing screenprint dots
      const lightness = dotGain(luma) * revealBias * intensityScale;
      if (lightness < 0.04) continue;

      const radius = Math.min(step * 0.66, step * Math.sqrt(lightness / Math.PI));
      if (radius < 0.45) continue;

      targetCtx.moveTo(px + radius, py);
      targetCtx.arc(px, py, radius, 0, Math.PI * 2);
    }
  }

  targetCtx.fill();
  targetCtx.restore();
}

export function mountHalftoneCanvas(
  canvas: HTMLCanvasElement,
  initialMotionEnabled: boolean,
): HalftoneController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setResolve: () => {},
      setMotionEnabled: () => {},
      redraw: () => {},
      destroy: () => {},
    };
  }

  const seed = canvas.dataset.halftoneSeed || 'patient-tap';
  const variant = canvas.dataset.halftoneVariant || 'overview';
  const plateKey = canvas.dataset.halftonePlate || 'cyan';
  const duoColor = PLATE_COLORS[plateKey] ?? PLATE_COLORS.cyan;
  const src = canvas.dataset.halftoneSrc || '';

  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  const cacheCanvas = document.createElement('canvas');
  const cacheCtx = cacheCanvas.getContext('2d');

  let motionEnabled = initialMotionEnabled;
  let resolveTarget = motionEnabled ? 0.35 : 1;
  let renderedResolve = -1;
  let hovered = false;
  let loupeX = -100;
  let loupeY = -100;
  let destroyed = false;
  let loadedImg: HTMLImageElement | null = null;
  let sampledW = 0;
  let sampledH = 0;
  let sampledPixels: Uint8ClampedArray | null = null;
  let cssW = 360;
  let cssH = 225;
  let hoverRaf = 0;

  const ensureSampleSource = () => {
    if (!sampleCtx) return;
    const targetSampleW = Math.max(96, Math.min(240, Math.round(cssW * 0.4)));
    const targetSampleH = Math.max(60, Math.min(150, Math.round(cssH * 0.4)));

    sampleCanvas.width = targetSampleW;
    sampleCanvas.height = targetSampleH;

    if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
      // Fill warm archival paper behind transparent logos (e.g. CESAC crest) before screening
      sampleCtx.fillStyle = '#eeeae3';
      sampleCtx.fillRect(0, 0, targetSampleW, targetSampleH);

      const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxAspect = targetSampleW / targetSampleH;

      if (seed === 'cesac') {
        const padH = targetSampleH * 0.84;
        const padW = padH * imgAspect;
        const drawW = padW > targetSampleW * 0.88 ? targetSampleW * 0.88 : padW;
        const drawH = drawW / imgAspect;
        const dx = (targetSampleW - drawW) * 0.5;
        const dy = (targetSampleH - drawH) * 0.5;
        sampleCtx.drawImage(loadedImg, 0, 0, loadedImg.naturalWidth, loadedImg.naturalHeight, dx, dy, drawW, drawH);
      } else {
        let sx = 0;
        let sy = 0;
        let sw = loadedImg.naturalWidth;
        let sh = loadedImg.naturalHeight;

        if (imgAspect > boxAspect) {
          sw = loadedImg.naturalHeight * boxAspect;
          sx = (loadedImg.naturalWidth - sw) * 0.5;
        } else {
          sh = loadedImg.naturalWidth / boxAspect;
          sy = (loadedImg.naturalHeight - sh) * 0.5;
        }
        sampleCtx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, targetSampleW, targetSampleH);
      }
    } else {
      drawProceduralPlate(sampleCtx, targetSampleW, targetSampleH, seed, variant);
    }

    sampledW = targetSampleW;
    sampledH = targetSampleH;
    sampledPixels = sampleCtx.getImageData(0, 0, targetSampleW, targetSampleH).data;
  };

  const rebuildCache = (resolveValue: number) => {
    if (!cacheCtx || !sampledPixels) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const pw = Math.round(cssW * dpr);
    const ph = Math.round(cssH * dpr);
    if (cacheCanvas.width !== pw || cacheCanvas.height !== ph) {
      cacheCanvas.width = pw;
      cacheCanvas.height = ph;
    }

    cacheCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cacheCtx.fillStyle = PAPER_HEX;
    cacheCtx.fillRect(0, 0, cssW, cssH);

    const pitch = cssW < 340 ? 6.2 : 7.4;

    // 75-degree Night CMYK accent screen plate
    drawBatchedPlate(
      cacheCtx,
      sampledPixels,
      sampledW,
      sampledH,
      cssW,
      cssH,
      pitch,
      COS75,
      SIN75,
      duoColor,
      resolveValue,
      0.72,
      0,
      cssW,
      0,
      cssH,
    );

    // 45-degree primary warm-chalk plate (#e0dcd3)
    drawBatchedPlate(
      cacheCtx,
      sampledPixels,
      sampledW,
      sampledH,
      cssW,
      cssH,
      pitch,
      COS45,
      SIN45,
      INK_HEX,
      resolveValue,
      0.66,
      0,
      cssW,
      0,
      cssH,
    );

    renderedResolve = resolveValue;
  };

  const paintToVisibleCanvas = (forceRebuild = false) => {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const nextW = Math.round(rect.width);
    const nextH = Math.round(rect.height);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const targetResolve = motionEnabled ? resolveTarget : 1;

    if (
      nextW !== cssW ||
      nextH !== cssH ||
      canvas.width !== Math.round(nextW * dpr) ||
      canvas.height !== Math.round(nextH * dpr)
    ) {
      cssW = nextW;
      cssH = nextH;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ensureSampleSource();
      forceRebuild = true;
    } else if (!sampledPixels) {
      ensureSampleSource();
      forceRebuild = true;
    }

    if (forceRebuild || Math.abs(targetResolve - renderedResolve) > 0.03) {
      rebuildCache(targetResolve);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(cacheCanvas, 0, 0, canvas.width, canvas.height);

    if (hovered && sampledPixels) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const radius = Math.max(40, Math.min(68, Math.min(cssW, cssH) * 0.28));
      const pitch = cssW < 340 ? 6.2 : 7.4;
      const finePitch = Math.max(3.0, pitch * 0.5);
      const minX = Math.max(0, loupeX - radius - 4);
      const maxX = Math.min(cssW, loupeX + radius + 4);
      const minY = Math.max(0, loupeY - radius - 4);
      const maxY = Math.min(cssH, loupeY + radius + 4);

      ctx.save();
      ctx.beginPath();
      ctx.arc(loupeX, loupeY, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = PAPER_HEX;
      ctx.fillRect(minX, minY, maxX - minX, maxY - minY);

      drawBatchedPlate(
        ctx,
        sampledPixels,
        sampledW,
        sampledH,
        cssW,
        cssH,
        finePitch,
        COS75,
        SIN75,
        duoColor,
        renderedResolve,
        0.72,
        minX,
        maxX,
        minY,
        maxY,
      );

      drawBatchedPlate(
        ctx,
        sampledPixels,
        sampledW,
        sampledH,
        cssW,
        cssH,
        finePitch,
        COS45,
        SIN45,
        INK_HEX,
        renderedResolve,
        0.66,
        minX,
        maxX,
        minY,
        maxY,
      );
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(loupeX, loupeY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = INK_HEX;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }
  };

  if (src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      ensureSampleSource();
      paintToVisibleCanvas(true);
    };
    img.src = src;
  }

  let isVisible = false;
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible && renderedResolve < 0) {
        paintToVisibleCanvas(true);
      }
    },
    { threshold: 0.01 },
  );
  observer.observe(canvas);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const scheduleHoverPaint = () => {
    if (hoverRaf || destroyed) return;
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      paintToVisibleCanvas(false);
    });
  };

  const onEnter = (event: PointerEvent) => {
    if (!finePointer) return;
    const rect = canvas.getBoundingClientRect();
    hovered = true;
    loupeX = event.clientX - rect.left;
    loupeY = event.clientY - rect.top;
    scheduleHoverPaint();
  };

  const onMove = (event: PointerEvent) => {
    if (!finePointer || !hovered) return;
    const rect = canvas.getBoundingClientRect();
    loupeX = event.clientX - rect.left;
    loupeY = event.clientY - rect.top;
    scheduleHoverPaint();
  };

  const onLeave = () => {
    hovered = false;
    scheduleHoverPaint();
  };

  canvas.addEventListener('pointerenter', onEnter);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  const resizeObserver = new ResizeObserver(() => {
    if (isVisible) paintToVisibleCanvas(true);
  });
  resizeObserver.observe(canvas);

  return {
    setResolve: (value: number) => {
      const clamped = Math.max(0.28, Math.min(1, value));
      resolveTarget = clamped >= 0.96 ? 1 : clamped;
      if (!motionEnabled || hovered || !isVisible) return;
      if (Math.abs(resolveTarget - renderedResolve) > 0.05) {
        paintToVisibleCanvas(true);
      }
    },
    setMotionEnabled: (enabled: boolean) => {
      motionEnabled = enabled;
      if (!enabled) {
        resolveTarget = 1;
      }
      if (isVisible || canvas.offsetParent !== null) {
        paintToVisibleCanvas(true);
      }
    },
    redraw: () => paintToVisibleCanvas(true),
    destroy: () => {
      destroyed = true;
      if (hoverRaf) cancelAnimationFrame(hoverRaf);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerenter', onEnter);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    },
  };
}
