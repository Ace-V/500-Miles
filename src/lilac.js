/**
 * lilac.js — Fullscreen Canvas 2D lilac flower
 * 600 florets (420 main + 180 secondary) in a spike-to-plateau shape.
 * Narrow tip at top, widens, then stays wide — never narrows.
 * Scroll shifts the viewing window down through the flower.
 */

const PAL = ['#c4a0d8','#b38acc','#d4b8ec','#9e78b2','#e0c8f4',
             '#a880c2','#ddc2f0','#f0dcff'];

const MAIN_COUNT = 420;
const SECONDARY_COUNT = 180;
const FOV = 800;
const MAX_RADIUS = 110;
const TAPER_SPEED = 5.5;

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
    this.draw(0, 0);
  }

  _resize() {
    const dpr = this.dpr;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.CX = window.innerWidth / 2;
    this.CY = window.innerHeight * 0.5;
  }

  /**
   * Generate 600 florets in a spike-to-plateau shape.
   * maxR = MAX_RADIUS * (1 - exp(-TAPER_SPEED * t))
   * Grows from 0 at tip to MAX_RADIUS and STAYS there.
   */
  _generateFlorets() {
    this.florets = [];

    // Main layer — 420 florets
    for (let i = 0; i < MAIN_COUNT; i++) {
      const t = i / MAIN_COUNT;
      const maxR = MAX_RADIUS * (1 - Math.exp(-TAPER_SPEED * t));
      const y3d = -300 + t * 420;
      const r = maxR * (0.1 + Math.random() * 0.9);
      const angle = Math.random() * Math.PI * 2;

      this.florets.push({
        x: r * Math.cos(angle),
        y: y3d,
        z: r * Math.sin(angle),
        size: 2.5 + Math.random() * 4,
        color: PAL[Math.floor(Math.random() * PAL.length)],
        oBase: 0.55 + Math.random() * 0.45
      });
    }

    // Secondary fill layer — 180 smaller, dimmer florets
    for (let i = 0; i < SECONDARY_COUNT; i++) {
      const t = i / SECONDARY_COUNT;
      const maxR = 85 * (1 - Math.exp(-TAPER_SPEED * t));
      const y3d = -300 + t * 420;
      const r = maxR * (0.1 + Math.random() * 0.9);
      const angle = Math.random() * Math.PI * 2;

      this.florets.push({
        x: r * Math.cos(angle),
        y: y3d,
        z: r * Math.sin(angle),
        size: 1 + Math.random() * 2.5,
        color: PAL[Math.floor(Math.random() * PAL.length)],
        oBase: 0.25 + Math.random() * 0.35
      });
    }
  }

  /**
   * Set scroll progress — applies subtle CSS scale to canvas.
   */
  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
    const scale = 1 + this.scrollProgress * 0.12;
    this.canvas.style.transform = `scale(${scale})`;
  }

  /**
   * Draw the lilac at the given Y rotation and scroll position.
   * scrollY shifts the viewing window down through the flower.
   * @param {number} rotY   - rotation in radians
   * @param {number} scrollY - window.scrollY pixels
   */
  draw(rotY, scrollY = 0) {
    this.rotY = rotY;
    const ctx = this.ctx;
    const W = window.innerWidth;
    const H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);

    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);

    // ── 1. Stem ──
    this._drawStem(ctx);

    // ── 2. Calculate scroll offset in 3D units ──
    const pageH = document.body.scrollHeight || 5000;
    const scrollFraction = scrollY / pageH;
    const yOffset = scrollFraction * 380;

    // ── 3. Project all florets ──
    const projected = [];
    for (let i = 0; i < this.florets.length; i++) {
      const f = this.florets[i];
      const rx2 = f.x * cosR - f.z * sinR;
      const rz2 = f.x * sinR + f.z * cosR;
      const sc = FOV / (FOV + rz2 + 120);
      const px = this.CX + rx2 * sc;
      const py = this.CY + (f.y - yOffset) * sc;

      // Only include florets that are on screen
      if (py > -50 && py < H + 50) {
        projected.push({
          px, py, sc, rz2,
          size: f.size,
          color: f.color,
          oBase: f.oBase
        });
      }
    }

    // ── 4. Sort by depth (painter's algorithm) ──
    projected.sort((a, b) => b.rz2 - a.rz2);

    // ── 5. Glow pass — soft halos behind main florets ──
    for (const p of projected) {
      if (p.oBase < 0.4) continue;
      const radius = Math.max(1, p.size * p.sc * 0.42);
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
      const radius = Math.max(0.8, p.size * p.sc * 0.42);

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
   * Draw the stem from just below the flower to near canvas bottom.
   */
  _drawStem(ctx) {
    const stemTopY = this.CY + 20;
    const stemBottomY = window.innerHeight - 10;

    const grad = ctx.createLinearGradient(this.CX, stemTopY, this.CX, stemBottomY);
    grad.addColorStop(0, 'rgba(120, 75, 155, 0.6)');
    grad.addColorStop(0.7, 'rgba(70, 45, 90, 0.2)');
    grad.addColorStop(1, 'rgba(70, 45, 90, 0.08)');

    ctx.beginPath();
    ctx.moveTo(this.CX, stemTopY);
    ctx.lineTo(this.CX, stemBottomY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  /**
   * Idle spin — call each animation frame when not scrolling.
   */
  idleSpin() {
    this.rotY += 0.003;
    this.draw(this.rotY, window.scrollY);
  }

  /**
   * Set rotation from scroll position.
   */
  setRotation(rotY) {
    this.rotY = rotY;
    this.draw(rotY, window.scrollY);
  }

  /**
   * Handle resize — re-size canvas and regenerate florets.
   */
  onResize() {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio, 2);
    this._resize();
    this._generateFlorets();
    this.draw(this.rotY, window.scrollY);
  }
}
