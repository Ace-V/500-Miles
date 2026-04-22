/**
 * spine.js — Spine line + connector dots reveal logic
 * The spine is handled by CSS (#spine-line). This module manages
 * connector dot + line visibility tied to IntersectionObserver.
 */

/**
 * Initialize spine reveal observers.
 * Call after cards are built and injected into #spine-container.
 * @param {HTMLElement[]} cardRows  - array of .card-row elements
 */
export function initSpineObserver(cardRows) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const row = entry.target;

        // Mark row as revealed (fades in connector line + dot)
        row.classList.add('revealed');

        // Mark the card as revealed (opacity + translateX animation)
        const card = row.querySelector('.spine-card');
        if (card) {
          card.classList.add('revealed');
        }

        // Trigger connector dot pulse after card entrance finishes (~700ms)
        const dot = row.querySelector('.connector-dot');
        if (dot) {
          const color = card ? card.dataset.color || 'lilac' : 'lilac';
          setTimeout(() => {
            dot.classList.add(`pulse-${color}`);
          }, 700);
        }

        // Stop observing once revealed
        observer.unobserve(row);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -10% 0px'
  });

  cardRows.forEach(row => observer.observe(row));
}
