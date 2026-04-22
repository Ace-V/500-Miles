/**
 * cards.js — Build and inject all 19 card DOM elements
 * Cards are centered in their rows; scroll-driven translateX moves them.
 * Each row gets a spine-dot that glows when the card is near center.
 */

import { CARDS, CATEGORY_LABELS, COLOR_HEX } from './cardData.js';

/**
 * Build all card rows and inject into the spine container.
 * @param {HTMLElement} container  - #spine-container
 * @param {object} audioPlayer    - AudioPlayer instance
 * @returns {{ rows: HTMLElement[], cards: HTMLElement[] }}
 */
export function buildCards(container, audioPlayer) {
  const rows = [];
  const cards = [];

  for (let i = 0; i < CARDS.length; i++) {
    const cardData = CARDS[i];
    const side = i % 2 === 0 ? 'left' : 'right';

    // ── Card Row (600px tall block) ──
    const row = document.createElement('div');
    row.className = `card-row ${side}`;
    row.id = `card-row-${i}`;
    row.dataset.index = i;
    row.dataset.category = cardData.category;

    // ── Spine Dot (replaces connector line + dot) ──
    const spineDot = document.createElement('div');
    spineDot.className = 'spine-dot';
    // Color matches card border color
    const dotColor = COLOR_HEX[cardData.color] || COLOR_HEX.lilac;
    spineDot.style.background = dotColor;
    spineDot.style.boxShadow = `0 0 12px ${dotColor}, 0 0 24px ${dotColor}40`;
    row.appendChild(spineDot);

    // ── The Card ──
    const card = document.createElement('div');
    card.className = `spine-card ${side}`;
    card.id = `card-${i}`;
    card.dataset.index = i;
    card.dataset.category = cardData.category;
    card.dataset.color = cardData.color;

    // Build inner content based on type
    const inner = _buildCardContent(cardData, i, audioPlayer);
    card.appendChild(inner);

    row.appendChild(card);
    container.appendChild(row);

    rows.push(row);
    cards.push(card);
  }

  return { rows, cards };
}

/**
 * Build card inner content by type.
 */
function _buildCardContent(data, index, audioPlayer) {
  const inner = document.createElement('div');
  inner.className = 'card-inner';

  const cat = CATEGORY_LABELS[data.category] || data.category.toUpperCase();
  const num = String(index + 1).padStart(2, '0');
  const titlePlain = data.title.replace(/<[^>]*>/g, '');

  switch (data.type) {
    case 'photo':
      _buildPhotoCard(inner, data, cat, num, titlePlain);
      break;
    case 'text':
      _buildTextCard(inner, data, cat, num, titlePlain);
      break;
    case 'audio':
      _buildAudioCard(inner, data, cat, num, titlePlain, audioPlayer);
      break;
    case 'video':
      _buildVideoCard(inner, data, cat, num, titlePlain);
      break;
    case 'memory':
      _buildMemoryCard(inner, data, cat, num, titlePlain);
      break;
    default:
      _buildTextCard(inner, data, cat, num, titlePlain);
  }

  return inner;
}

function _buildPhotoCard(inner, data, cat, num, titlePlain) {
  inner.innerHTML = `
    <div class="card-number">${num}</div>
    <div class="card-media">
      <div class="card-media-placeholder">
        <span>+ ADD PHOTO</span>
      </div>
    </div>
    <div class="card-category">${cat}</div>
    <div class="card-title" data-text="${titlePlain}">${data.title}</div>
    <div class="card-subtitle">${data.subtitle}</div>
    <div class="card-description">${data.description}</div>
  `;

  // Photo upload
  const placeholder = inner.querySelector('.card-media-placeholder');
  const mediaContainer = inner.querySelector('.card-media');
  placeholder.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const url = URL.createObjectURL(file);
        mediaContainer.innerHTML = `<img src="${url}" alt="${titlePlain}" />`;
      }
    };
    input.click();
  });
}

function _buildTextCard(inner, data, cat, num, titlePlain) {
  inner.innerHTML = `
    <div class="card-number">${num}</div>
    <div class="card-media">
      <div class="card-media-placeholder" style="background: linear-gradient(135deg, rgba(240,136,200,0.06), rgba(196,160,216,0.08));">
        <span>✦</span>
      </div>
    </div>
    <div class="card-category">${cat}</div>
    <div class="card-title" data-text="${titlePlain}">${data.title}</div>
    <div class="card-subtitle">${data.subtitle}</div>
    <div class="card-description">${data.description}</div>
  `;
}

function _buildAudioCard(inner, data, cat, num, titlePlain, audioPlayer) {
  inner.innerHTML = `
    <div class="card-number">${num}</div>
    <div class="card-media">
      <div class="card-media-placeholder" style="background: linear-gradient(135deg, rgba(77,232,212,0.06), rgba(196,160,216,0.08));">
        <span>♪</span>
      </div>
    </div>
    <div class="card-category">${cat}</div>
    <div class="card-title" data-text="${titlePlain}">${data.title}</div>
    <div class="card-subtitle">${data.subtitle}</div>
    <div class="card-description">${data.description}</div>
    <div class="audio-player" id="audio-player-${data.id}">
      <div class="audio-upload">
        <label for="audio-file-${data.id}">CHOOSE FILE</label>
        <input type="file" id="audio-file-${data.id}" accept="audio/*" />
        <span class="audio-filename">No file chosen</span>
      </div>
      <div class="audio-controls" style="display: none;">
        <button class="audio-play-btn">▶</button>
        <div class="waveform-container" id="waveform-${data.id}"></div>
      </div>
    </div>
  `;

  // Wire up audio player
  if (audioPlayer) {
    const fileInput = inner.querySelector(`#audio-file-${data.id}`);
    const filenameEl = inner.querySelector('.audio-filename');
    const controlsEl = inner.querySelector('.audio-controls');
    const playBtn = inner.querySelector('.audio-play-btn');
    const waveformEl = inner.querySelector(`#waveform-${data.id}`);

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        filenameEl.textContent = file.name;
        controlsEl.style.display = 'flex';
        audioPlayer.loadFile(data.id, file, waveformEl, playBtn);
      }
    });
  }
}

function _buildVideoCard(inner, data, cat, num, titlePlain) {
  inner.innerHTML = `
    <div class="card-number">${num}</div>
    <div class="card-media">
      <div class="card-media-placeholder" style="background: linear-gradient(135deg, rgba(196,160,216,0.06), rgba(77,232,212,0.05));">
        <span>▶ ADD VIDEO</span>
      </div>
    </div>
    <div class="card-category">${cat}</div>
    <div class="card-title" data-text="${titlePlain}">${data.title}</div>
    <div class="card-subtitle">${data.subtitle}</div>
    <div class="card-description">${data.description}</div>
  `;

  // Video upload
  const placeholder = inner.querySelector('.card-media-placeholder');
  const mediaContainer = inner.querySelector('.card-media');
  placeholder.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const url = URL.createObjectURL(file);
        mediaContainer.innerHTML = `<video src="${url}" controls autoplay muted loop style="width:100%;height:100%;object-fit:cover;opacity:0.7;"></video>`;
      }
    };
    input.click();
  });
}

function _buildMemoryCard(inner, data, cat, num, titlePlain) {
  inner.innerHTML = `
    <div class="card-number">${num}</div>
    <div class="card-media">
      <div class="card-media-placeholder" style="background: radial-gradient(ellipse at center, rgba(196,160,216,0.1), transparent 70%);">
        <span>❋</span>
      </div>
    </div>
    <div class="card-category">${cat}</div>
    <div class="card-title" data-text="${titlePlain}">${data.title}</div>
    <div class="card-subtitle">${data.subtitle}</div>
    <div class="card-description">${data.description}</div>
  `;
}
