import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import { initFractalCanvas } from './components/fractalCanvas.js';
import { initTierExplorer } from './components/tierExplorer.js';
import { initBatteryTrackSelector } from './components/batteryTrack.js';
import { initSavingsCalculator } from './components/savingsCalc.js';
import { initIntakeForm } from './components/intakeForm.js';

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

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initFractalCanvas('hero-fractal-canvas');

  const planner = initIntakeForm();
  const calculator = initSavingsCalculator({
    onSendToPlanner: (config) => {
      if (planner) planner.prefill(config);
    },
  });

  initTierExplorer({
    onSelectForCalculator: (tierId) => {
      if (calculator) calculator.setTier(tierId);
    },
  });

  initBatteryTrackSelector({
    onTrackChange: (track) => {
      if (calculator) calculator.setTrack(track);
    },
  });
});
