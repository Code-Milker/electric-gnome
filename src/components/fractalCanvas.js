/**
 * Electric Gnome — Tasteful Subtle Fractal Filigree Canvas
 * Draws slow-breathing golden-ratio fern/Lichtenberg energy branches along the
 * edges of dark forest sections. Honors prefers-reduced-motion automatically.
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

  function drawBranch(x, y, len, angle, depth, maxDepth, sway, alpha) {
    if (depth <= 0 || len < 4) return;

    const endX = x + Math.cos(angle) * len;
    const endY = y + Math.sin(angle) * len;

    const ratio = depth / maxDepth;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    // Warm burnished copper -> sunlit amber at fine fractal tips
    const r = Math.round(214 + (1 - ratio) * 32);
    const g = Math.round(128 + (1 - ratio) * 62);
    const b = Math.round(48 + (1 - ratio) * 44);
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * (0.28 + ratio * 0.55)})`;
    ctx.lineWidth = Math.max(0.55, ratio * 1.8);
    ctx.stroke();

    // Golden-ratio recursive bifurcation with subtle Fibonacci curl
    const nextLen = len * 0.69;
    const spread = 0.42 + sway * 0.045;
    drawBranch(endX, endY, nextLen, angle - spread, depth - 1, maxDepth, sway, alpha * 0.9);
    drawBranch(endX, endY, nextLen * 0.94, angle + spread * 0.86, depth - 1, maxDepth, sway, alpha * 0.86);

    // Occasional subtle third fractal tendril for natural fern geometry
    if (depth === 4 || depth === 3) {
      drawBranch(
        endX,
        endY,
        nextLen * 0.56,
        angle + sway * 0.12,
        depth - 2,
        maxDepth,
        sway,
        alpha * 0.55
      );
    }
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, width, height);
    const t = time * 0.00045;
    const sway = Math.sin(t) * 0.65 + pointerOffset * 0.45;

    // Right woodland edge fractal fern-filament
    const baseLen = Math.min(width, height) * 0.145;
    drawBranch(
      width * 0.97,
      height * 0.94,
      baseLen,
      -Math.PI * 0.64 + sway * 0.03,
      6,
      6,
      sway,
      0.34
    );

    // Subtle upper-right canopy tendril
    drawBranch(
      width * 0.88,
      height * 0.02,
      baseLen * 0.72,
      Math.PI * 0.62 - sway * 0.03,
      5,
      5,
      -sway,
      0.22
    );

    // Subtle lower-left mossy root tendril (stays tucked away from headline text)
    if (width > 900) {
      drawBranch(
        width * 0.02,
        height * 0.98,
        baseLen * 0.64,
        -Math.PI * 0.28 + sway * 0.025,
        5,
        5,
        sway * 0.8,
        0.2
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
