/**
 * Cursor.js — Custom cursor: 5px white dot + 28px trailing ring
 */

export class Cursor {
  constructor() {
    this.dot = document.getElementById('cursor-dot');
    this.ring = document.getElementById('cursor-ring');

    this.mouseX = 0;
    this.mouseY = 0;
    this.ringX = 0;
    this.ringY = 0;

    this._bindEvents();
  }

  _bindEvents() {
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      // Dot follows instantly
      this.dot.style.left = `${this.mouseX}px`;
      this.dot.style.top = `${this.mouseY}px`;
    });

    // Hover effect on interactive elements
    const interactives = 'a, button, label, input, .cat-btn, .audio-play-btn, .card-media-placeholder, #top-nav, .spine-card, .connector-dot, .progress-dot';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactives)) {
        this.ring.classList.add('hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactives)) {
        this.ring.classList.remove('hover');
      }
    });
  }

  update() {
    // Ring trails with lerp
    this.ringX += (this.mouseX - this.ringX) * 0.15;
    this.ringY += (this.mouseY - this.ringY) * 0.15;
    this.ring.style.left = `${this.ringX}px`;
    this.ring.style.top = `${this.ringY}px`;
  }
}
