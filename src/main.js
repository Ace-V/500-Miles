/**
 * main.js — Init, scroll listener, resize, module orchestration
 * "For Her" — Vertical spine scroll experience
 *
 * The WORLD scrolls. The LILAC stays fixed and rotates in place.
 * Cards slide in horizontally from offscreen and pass through the lilac.
 */
import './style.css';

import { Lilac } from './lilac.js';
import { buildCards } from './cards.js';
import { Particles } from './particles.js';
import { AudioPlayer } from './audio/AudioPlayer.js';
import { Nav } from './ui/Nav.js';
import { Cursor } from './ui/Cursor.js';
import { CARDS } from './cardData.js';

// ══════════════════════════════════════════════════════════════
// Initialize Modules
// ══════════════════════════════════════════════════════════════

// Audio player (shared across audio cards)
const audioPlayer = new AudioPlayer();

// Lilac flower — Canvas 2D, fixed center
const lilac = new Lilac();
const lilacCanvas = document.getElementById('lilac-canvas');
lilac.init(lilacCanvas);

// Build card DOM into #spine-container
const spineContainer = document.getElementById('spine-container');
const { rows, cards } = buildCards(spineContainer, audioPlayer);

// Particles — Three.js WebGL on #particle-bg
const particleBg = document.getElementById('particle-bg');
const particles = new Particles();
particles.init(particleBg);

// UI
const nav = new Nav(rows, cards);
const cursor = new Cursor();

// Card counter element
const cardCounter = document.getElementById('card-counter');

// Scroll hint
const scrollHint = document.getElementById('scroll-hint');
let hasScrolled = false;

// ══════════════════════════════════════════════════════════════
// Mouse tracking for particles parallax
// ══════════════════════════════════════════════════════════════

let mouseNX = 0;
let mouseNY = 0;

window.addEventListener('mousemove', (e) => {
  mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNY = -(e.clientY / window.innerHeight) * 2 + 1;
});

// ══════════════════════════════════════════════════════════════
// Scroll-driven card animation logic
// ══════════════════════════════════════════════════════════════

/**
 * Update all scroll-driven elements: lilac rotation + scale,
 * card translateX + opacity + z-index, spine dot glow.
 */
function updateScrollState() {
  const scrollY = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const progress = scrollY / Math.max(maxScroll, 1);

  // ── 1. Rotate lilac ──
  lilac.setRotation(scrollY * 0.0022);

  // ── 2. Bloom lilac based on scroll progress ──
  lilac.setScrollProgress(progress);

  // ── 3. Move each card based on scroll position ──
  const viewH = window.innerHeight;
  const viewCenter = viewH / 2;

  rows.forEach((row, i) => {
    const rect = row.getBoundingClientRect();
    const rowCenter = rect.top + rect.height / 2;
    const prog = (viewCenter - rowCenter) / viewH;

    const card = row.querySelector('.spine-card');
    if (!card) return;

    const isLeft = card.classList.contains('left');
    const distFromCenter = Math.abs(prog);

    // rotation: max tilt = 55deg when far away, 0deg when centered
    const maxTilt = 55;
    const rotY = isLeft
      ? prog * -maxTilt
      : prog * maxTilt;
    const clampedRotY = Math.max(-maxTilt, Math.min(maxTilt, rotY));

    // translateX: how far off-center the card is
    const tx = isLeft
      ? prog * window.innerWidth * 1.3
      : prog * -window.innerWidth * 1.3;

    // scale slightly at center for emphasis
    const scaleBoost = distFromCenter < 0.2
      ? 1 + (0.2 - distFromCenter) * 0.15
      : 1;

    // combine: perspective + translate + rotate + scale
    card.style.transform =
      `perspective(1200px) translate(calc(-50% + ${tx}px), -50%) rotateY(${clampedRotY}deg) scale(${scaleBoost})`;

    // opacity
    card.style.opacity = Math.max(0, 1 - distFromCenter * 1.5);

    // Z-index sandwich: card in front of lilac only when centered
    if (distFromCenter < 0.2) {
      card.style.zIndex = '20';
      card.style.pointerEvents = 'auto';
    } else {
      card.style.zIndex = '6';
      card.style.pointerEvents = 'none';
    }

    // ── 4. Spine dot for this row ──
    const dot = row.querySelector('.spine-dot');
    if (dot) {
      const dist = Math.abs(prog);
      dot.style.opacity = Math.max(0, 1 - dist * 3.5);
      const dotScale = 1 + Math.max(0, 1 - dist / 0.3) * 0.9;
      dot.style.transform = `translate(-50%, -50%) scale(${dotScale})`;
    }
  });

  // ── 5. Update active card index for nav/counter ──
  const activeIdx = Math.min(
    Math.round(progress * (CARDS.length - 1)),
    CARDS.length - 1
  );
  nav.setActiveCard(activeIdx);
  cardCounter.textContent =
    String(activeIdx + 1).padStart(2, '0') + ' / ' + CARDS.length;
}

// ══════════════════════════════════════════════════════════════
// Scroll Listener — drives everything
// ══════════════════════════════════════════════════════════════

let lastScrollY = 0;
let isScrolling = false;
let scrollTimeout = null;

window.addEventListener('scroll', () => {
  updateScrollState();

  // ── Hide scroll hint on first scroll ──
  if (!hasScrolled && window.scrollY > 30) {
    hasScrolled = true;
    scrollHint.classList.add('hidden');
  }

  // ── Track scrolling state for idle spin ──
  isScrolling = true;
  lastScrollY = window.scrollY;
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    isScrolling = false;
  }, 150);
}, { passive: true });

// Run once on page load so cards start in correct offscreen positions
updateScrollState();

// ══════════════════════════════════════════════════════════════
// Resize Handler
// ══════════════════════════════════════════════════════════════

window.addEventListener('resize', () => {
  particles.onResize();
  lilac.onResize();
  updateScrollState();
});

// ══════════════════════════════════════════════════════════════
// Animation Loop — particles, idle lilac spin, cursor
// ══════════════════════════════════════════════════════════════

let startTime = performance.now();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = (performance.now() - startTime) / 1000;

  // Particles
  particles.setMouse(mouseNX, mouseNY);
  particles.update(elapsed);

  // Idle lilac spin when not scrolling
  if (!isScrolling) {
    lilac.idleSpin();
  }

  // Cursor ring trail
  cursor.update();
}

animate();

console.log('🌸 For Her — loaded');
