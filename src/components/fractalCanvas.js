/**
 * Electric Gnome — Punchy Fractal Filigree Canvas
 * Draws slow-breathing golden-ratio fern/Lichtenberg energy branches in electric
 * emerald green, sunlit gold, and crimson sparks along the edges of the hero.
 */

export function initFractalCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let animFrame = null;
  let pointerOffset = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (prefersReduced) drawFrame(0);
  }

  function drawBranch(x, y, len, angle, depth, maxDepth, sway, alpha, palette) {
    if (depth <= 0 || len < 4) return;

    const endX = x + Math.cos(angle) * len;
    const endY = y + Math.sin(angle) * len;

    const ratio = depth / maxDepth;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);

    let r;
    let g;
    let b;
    if (palette === 'emerald') {
      // Vibrant emerald green -> bright lime-gold tips
      r = Math.round(52 + (1 - ratio) * 145);
      g = Math.round(212 + (1 - ratio) * 32);
      b = Math.round(122 - (1 - ratio) * 35);
    } else {
      // Poppin' scarlet-orange -> electric golden sparks
      r = Math.round(234 + (1 - ratio) * 21);
      g = Math.round(78 + (1 - ratio) * 135);
      b = Math.round(45 + (1 - ratio) * 35);
    }

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * (0.34 + ratio * 0.56)})`;
    ctx.lineWidth = Math.max(0.7, ratio * 2.1);
    ctx.stroke();

    const nextLen = len * 0.69;
    const spread = 0.43 + sway * 0.048;
    drawBranch(endX, endY, nextLen, angle - spread, depth - 1, maxDepth, sway, alpha * 0.9, palette);
    drawBranch(endX, endY, nextLen * 0.94, angle + spread * 0.86, depth - 1, maxDepth, sway, alpha * 0.86, palette);

    if (depth === 4 || depth === 3) {
      drawBranch(
        endX,
        endY,
        nextLen * 0.56,
        angle + sway * 0.14,
        depth - 2,
        maxDepth,
        sway,
        alpha * 0.58,
        palette === 'emerald' ? 'spark' : 'emerald'
      );
    }
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, width, height);
    const t = time * 0.00055;
    const sway = Math.sin(t) * 0.68 + pointerOffset * 0.45;

    const baseLen = Math.min(width, height) * 0.15;
    drawBranch(
      width * 0.97,
      height * 0.95,
      baseLen,
      -Math.PI * 0.64 + sway * 0.03,
      6,
      6,
      sway,
      0.38,
      'spark'
    );

    drawBranch(
      width * 0.89,
      height * 0.02,
      baseLen * 0.74,
      Math.PI * 0.62 - sway * 0.03,
      5,
      5,
      -sway,
      0.28,
      'emerald'
    );

    if (width > 900) {
      drawBranch(
        width * 0.02,
        height * 0.98,
        baseLen * 0.66,
        -Math.PI * 0.28 + sway * 0.025,
        5,
        5,
        sway * 0.8,
        0.26,
        'emerald'
      );
    }
  }

  function loop(time) {
    drawFrame(time);
    animFrame = window.requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!prefersReduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        const norm = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        pointerOffset += (norm - pointerOffset) * 0.08;
      },
      { passive: true }
    );
    animFrame = window.requestAnimationFrame(loop);
  }

  return () => {
    if (animFrame) window.cancelAnimationFrame(animFrame);
    window.removeEventListener('resize', resize);
  };
}
