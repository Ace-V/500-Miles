/**
 * Nav.js — UI chrome: top nav, category filter, progress dots
 * No carousel dependency — uses scrollIntoView for navigation.
 */
import { CARDS } from '../cardData.js';

export class Nav {
  /**
   * @param {HTMLElement[]} cardRows - array of .card-row elements
   * @param {HTMLElement[]} cardEls  - array of .spine-card elements
   */
  constructor(cardRows, cardEls) {
    this.cardRows = cardRows;
    this.cardEls = cardEls;
    this.activeIndex = 0;

    this._buildProgressDots();
    this._bindCategoryNav();
  }

  _buildProgressDots() {
    const container = document.getElementById('progress-dots');
    container.innerHTML = '';

    for (let i = 0; i < CARDS.length; i++) {
      const dot = document.createElement('div');
      dot.className = 'progress-dot';
      if (i === 0) dot.classList.add('active');
      dot.dataset.index = i;

      // Click → scroll to that card
      dot.addEventListener('click', () => {
        const row = this.cardRows[i];
        if (row) {
          row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      container.appendChild(dot);
    }

    this.dots = container.querySelectorAll('.progress-dot');
  }

  _bindCategoryNav() {
    const buttons = document.querySelectorAll('.cat-btn');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.dataset.category;
        if (category === 'all') {
          // Scroll to first card
          if (this.cardRows[0]) {
            this.cardRows[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          // Find first card of this category
          const index = CARDS.findIndex(c => c.category === category);
          if (index !== -1 && this.cardRows[index]) {
            this.cardRows[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    });
  }

  /**
   * Update progress dots to reflect the active card index.
   * Called from scroll listener in main.js.
   * @param {number} activeIndex
   */
  setActiveCard(activeIndex) {
    if (activeIndex !== this.activeIndex) {
      this.activeIndex = activeIndex;

      this.dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeIndex);
      });
    }
  }
}
