import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import { initFractalCanvas } from './components/fractalCanvas.js';
import { initTierExplorer } from './components/tierExplorer.js';
import { initBatteryTrackSelector } from './components/batteryTrack.js';
import { initSavingsCalculator } from './components/savingsCalc.js';
import { initIntakeForm } from './components/intakeForm.js';
import { initTurnkeyCarousel } from './components/turnkeyCarousel.js';

function initNavigation() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const links = document.querySelectorAll('.nav-links a');

  if (!header) return;

  const updateScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });

  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('is-menu-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  links.forEach((link) => {
    link.addEventListener('click', () => {
      header.classList.remove('is-menu-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFractalCanvas('hero-fractal-canvas');
  initTurnkeyCarousel();

  const planner = initIntakeForm();
  const calculator = initSavingsCalculator({
    onSendToPlanner: (config) => {
      if (planner) planner.prefill(config);
    },
    onStateChange: (config) => {
      if (planner) planner.syncFromCalculator(config);
    },
  });

  const explorer = initTierExplorer({
    onSelectForCalculator: (tierId) => {
      if (calculator) calculator.setTier(tierId);
    },
  });

  initBatteryTrackSelector({
    onTrackChange: (track) => {
      if (calculator) calculator.setTrack(track);
    },
  });

  // Wire clickable Hero 5-Tier Ladder items directly into Stage 01 Tier Explorer + Calculator
  const heroLadder = document.getElementById('hero-ladder-grid');
  if (heroLadder && explorer) {
    const activateHeroTier = (el) => {
      const tierId = el?.dataset?.heroTier;
      if (!tierId) return;
      explorer.selectTier(tierId);
      const pkgSection = document.getElementById('packages');
      if (pkgSection) pkgSection.scrollIntoView({ behavior: 'smooth' });
    };

    heroLadder.addEventListener('click', (e) => {
      const item = e.target.closest('[data-hero-tier]');
      if (item) activateHeroTier(item);
    });

    heroLadder.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const item = e.target.closest('[data-hero-tier]');
      if (!item) return;
      e.preventDefault();
      activateHeroTier(item);
    });
  }
});
