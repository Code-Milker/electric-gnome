import { BATTERY_TRACKS } from '../data/catalog.js';

export function initBatteryTrackSelector({ onTrackChange }) {
  const buttons = document.querySelectorAll('[data-track-filter]');
  const cards = document.querySelectorAll('.track-card[data-track]');
  const chooseBtns = document.querySelectorAll('[data-choose-track]');
  if (!buttons.length || !cards.length) return;

  function applyFilter(mode) {
    buttons.forEach((btn) => {
      const isMatch = btn.dataset.trackFilter === mode;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    cards.forEach((card) => {
      const track = card.dataset.track;
      if (mode === 'both') {
        card.classList.remove('is-highlighted', 'is-dimmed');
      } else if (track === mode) {
        card.classList.add('is-highlighted');
        card.classList.remove('is-dimmed');
      } else {
        card.classList.remove('is-highlighted');
        card.classList.add('is-dimmed');
      }
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.trackFilter);
    });
  });

  chooseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.chooseTrack;
      if (!BATTERY_TRACKS[chosen]) return;
      applyFilter(chosen);
      if (onTrackChange) onTrackChange(chosen);
      const calc = document.getElementById('calculator');
      if (calc) calc.scrollIntoView({ behavior: 'smooth' });
    });
  });

  applyFilter('both');
}
