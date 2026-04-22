/**
 * lilac.js — Fullscreen Canvas 2D lilac flower
 * 600 florets (420 main + 180 secondary) in a bell-curve oval spike.
 * Narrow tip, fat middle, tapers back in toward stem — like a real lilac.
 */

const PAL = ['#c4a0d8','#b38acc','#d4b8ec','#9e78b2','#e0c8f4',
             '#a880c2','#ddc2f0','#f0dcff'];

const MAIN_COUNT = 420;
const SECONDARY_COUNT = 180;
const FOV = 800;

export class Lilac {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.florets = [];
    this.rotY = 0;
    this.scrollProgress = 0;
    this.dpr = 1;
    this.CX = 0;
    this.CY = 0;
  }

  init(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio, 2);
    this._resize();
    this._generateFlorets();
    this.draw(0);
  }

  _resize() {
    const dpr = this.dpr;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.CX = window.innerWidth / 2;
    this.CY = window.innerHeight * 0.48;
  }

  /**
   * Generate 600 florets in a bell-curve oval shape.
   * Radius peaks at t=0.45, tapers at both tip and base.
   */
  _generateFlorets() {
    this.florets = [];
    const peakT = 0.45;
    const sigma = 0.28;

    // Main layer — 420 florets
    for (let i = 0; i < MAIN_COUNT; i++) {
      const t = i / MAIN_COUNT;
      const bell = Math.exp(-Math.pow((t - peakT) / sigma, 2));
      const maxR = 5 + bell * 95;
      const y3d = -280 + t * 360;
      const r = maxR * (0.15 + Math.random() * 0.85);
      const angle = Math.random() * Math.PI * 2;

      this.florets.push({
        x: r * Math.cos(angle),
        y: y3d,
        z: r * Math.sin(angle),
        size: 2.5 + Math.random() * 4.5,
        color: PAL[Math.floor(Math.random() * PAL.length)],
        oBase: 0.55 + Math.random() * 0.45
      });
    }

    // Secondary fill layer — 180 smaller, dimmer florets
    for (let i = 0; i < SECONDARY_COUNT; i++) {
      const t = i / SECONDARY_COUNT;
      const bell = Math.exp(-Math.pow((t - peakT) / sigma, 2));
      const maxR = 5 + bell * 95;
      const y3d = -280 + t * 360;
      const r = maxR * (0.15 + Math.random() * 0.85);
      const angle = Math.random() * Math.PI * 2;

      this.florets.push({
        x: r * Math.cos(angle),
        y: y3d,
        z: r * Math.sin(angle),
        size: 1 + Math.random() * 2.5,
        color: PAL[Math.floor(Math.random() * PAL.length)],
        oBase: 0.3 + Math.random() * 0.35
      });
    }
  }

  /**
   * Set scroll progress — applies subtle CSS scale to canvas.
   * No floret expansion; just a gentle zoom.
   */
  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
    const scale = 1 + this.scrollProgress * 0.12;
    this.canvas.style.transform = `scale(${scale})`;
  }

  draw(rotY) {
    this.rotY = rotY;
    const ctx = this.ctx;
    const W = window.innerWidth;
    const H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);

    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);

    // ── 1. Stem ──
    this._drawStem(ctx);

    // ── 2. Leaves ──
    this._drawLeaves(ctx, cosR, sinR);

    // ── 3. Project all florets (no bloom expansion) ──
    const projected = [];
    for (let i = 0; i < this.florets.length; i++) {
      const f = this.florets[i];
      const rx2 = f.x * cosR - f.z * sinR;
      const rz2 = f.x * sinR + f.z * cosR;
      const sc = FOV / (FOV + rz2 + 120);

      projected.push({
        px: this.CX + rx2 * sc,
        py: this.CY + f.y * sc,
        sc, rz2,
        size: f.size,
        color: f.color,
        oBase: f.oBase
      });
    }

    // ── 4. Sort by depth (painter's algorithm) ──
    projected.sort((a, b) => b.rz2 - a.rz2);

    // ── 5. Glow pass — soft halos behind main florets ──
    for (const p of projected) {
      if (p.oBase < 0.4) continue;
      const radius = Math.max(1, p.size * p.sc * 0.4);
      ctx.globalAlpha = 0.06;
      ctx.beginPath();
      ctx.arc(p.px, p.py, radius * 3.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    // ── 6. Draw florets ──
    for (const p of projected) {
      const depth = Math.min(1, Math.max(0, (p.rz2 + 120) / 240));
      const alpha = p.oBase * (0.25 + depth * 0.75);
      const radius = Math.max(0.8, p.size * p.sc * 0.4);

      ctx.globalAlpha = Math.min(alpha, 1);
      ctx.beginPath();
      ctx.arc(p.px, p.py, radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Specular highlight on front-facing florets
      if (p.rz2 < -15 && radius > 2) {
        ctx.globalAlpha = 0.15;
        ctx.beginPath();
        ctx.arc(p.px - radius * 0.28, p.py - radius * 0.28,
                radius * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
  }

  /**
   * Draw the stem from just below the flower base to near the canvas bottom.
   */
  _drawStem(ctx) {
    const stemTopY = this.CY + 30;
    const stemBottomY = window.innerHeight - 20;

    const grad = ctx.createLinearGradient(this.CX, stemTopY, this.CX, stemBottomY);
    grad.addColorStop(0, 'rgba(120, 75, 155, 0.6)');
    grad.addColorStop(0.7, 'rgba(70, 45, 90, 0.2)');
    grad.addColorStop(1, 'rgba(70, 45, 90, 0.08)');

    ctx.beginPath();
    ctx.moveTo(this.CX, stemTopY);
    ctx.lineTo(this.CX, stemBottomY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  /**
   * Draw two green leaf ellipses on the stem.
   */
  _drawLeaves(ctx, cosR, sinR) {
    const leaves = [
      { x: -14, y: this.CY + 120, tilt: 0.32 },
      { x: 14, y: this.CY + 165, tilt: -0.32 }
    ];

    for (const leaf of leaves) {
      const lx = leaf.x;
      const sc = FOV / (FOV + lx * sinR + 50);
      const lpx = this.CX + lx * cosR * sc;
      const lpy = leaf.y;

      ctx.save();
      ctx.translate(lpx, lpy);
      ctx.rotate(leaf.tilt);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(85, 115, 70, 0.55)';
      ctx.globalAlpha = 0.7 * sc;
      ctx.fill();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  /**
   * Idle spin — call each animation frame when not scrolling.
   */
  idleSpin() {
    this.rotY += 0.003;
    this.draw(this.rotY);
  }

  /**
   * Set rotation from scroll position.
   */
  setRotation(rotY) {
    this.rotY = rotY;
    this.draw(rotY);
  }

  /**
   * Handle resize — re-size canvas and regenerate florets.
   */
  onResize() {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio, 2);
    this._resize();
    this._generateFlorets();
    this.draw(this.rotY);
  }
}
