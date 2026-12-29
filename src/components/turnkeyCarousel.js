/**
 * Mobile-First Swipeable Left/Right Split Turnkey Comparison Carousel
 * Peek-card horizontal scroll-snap deck on mobile with dedicated VS header seam,
 * scannable punchy copy, segmented progress bar, touch swipe, and mouse drag.
 */

const COMPARISONS = [
  {
    num: '01',
    category: 'Entry Cost & Financing',
    turnkeyTitle: '$38K–$65K All-or-Nothing',
    turnkeyBody:
      'Huge lump-sum quotes padded with 25–35% hidden loan dealer fees or 25-year leases.',
    turnkeyChip: '25–35% Dealer Fees',
    gnomeTitle: 'Start at $3,250 · Scale Anytime',
    gnomeBody:
      'Line-item hardware + local labor. Start with a Spark Cart or EV Solar ($9.4K) on your timeline.',
    gnomeChip: 'Zero Dealer Markup',
  },
  {
    num: '02',
    category: 'Blackout & Storm Power',
    turnkeyTitle: 'Goes Dark in Outages',
    turnkeyBody:
      'Standard grid-tied installs shut off during storms unless you add a $14K+ locked battery wall.',
    turnkeyChip: 'No Native Backup',
    gnomeTitle: 'Battery-Native From Day 1',
    gnomeBody:
      'Every hybrid inverter runs 48V LiFePO4 storage natively with <10ms storm switchover.',
    gnomeChip: '<10ms Auto Backup',
  },
  {
    num: '03',
    category: 'Adding Capacity Later',
    turnkeyTitle: 'Locked & Hard to Expand',
    turnkeyBody:
      'Proprietary cloud inverters force separate sub-systems or full swaps when you add an EV or heat pump.',
    turnkeyChip: 'Vendor Lock-In',
    gnomeTitle: 'Open 48V Bus · Plug & Stack',
    gnomeBody:
      'Slide another 5.12 kWh brick into the rack or tie in another solar string in an afternoon.',
    gnomeChip: '100% Carry-Forward',
  },
  {
    num: '04',
    category: 'Long-Term Serviceability',
    turnkeyTitle: 'Orphaned Sealed Hardware',
    turnkeyBody:
      'If a national dealer folds or sunsets an app generation, you are stuck with unserviceable gear.',
    turnkeyChip: 'Cloud Dependent',
    gnomeTitle: '15-Minute Module Swaps',
    gnomeBody:
      'Standardized breakers, inverters & rack bricks—swap any single unit without touching the array.',
    gnomeChip: 'Open Local Control',
  },
  {
    num: '05',
    category: 'Speed to Power',
    turnkeyTitle: '3–6 Month Utility Wait',
    turnkeyBody:
      'Months stuck in utility engineering and permission-to-operate queues before 1 watt flows.',
    turnkeyChip: 'Red-Tape Delays',
    gnomeTitle: 'Make Power on Day 1',
    gnomeBody:
      'Off-grid Spark Cart and EV Solar setups generate and charge immediately with zero utility wait.',
    gnomeChip: 'Instant Generation',
  },
];

export function initTurnkeyCarousel() {
  const root = document.getElementById('turnkey-carousel');
  if (!root) return null;

  root.innerHTML = `
    <div class="compare-deck-bar">
      <div class="compare-status">
        <span class="mono compare-counter" id="compare-counter">01 / 05</span>
        <span class="compare-active-cat" id="compare-active-cat">${COMPARISONS[0].category}</span>
      </div>
      <div class="compare-controls">
        <button type="button" class="compare-nav-btn" id="compare-prev" aria-label="Previous comparison">←</button>
        <button type="button" class="compare-nav-btn" id="compare-next" aria-label="Next comparison">→</button>
      </div>
    </div>

    <div class="compare-progress-track" id="compare-progress" role="tablist" aria-label="Comparison topics">
      ${COMPARISONS.map(
        (item, idx) => `
        <button
          type="button"
          class="compare-seg ${idx === 0 ? 'is-active' : ''}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          aria-label="Slide ${idx + 1}: ${item.category}"
          data-dot-index="${idx}"
        >
          <span class="compare-seg-bar"></span>
          <span class="compare-seg-label">${item.category}</span>
        </button>
      `
      ).join('')}
    </div>

    <div class="compare-viewport" id="compare-viewport" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Traditional Turnkey vs Electric Gnome Modular">
      ${COMPARISONS.map(
        (item, idx) => `
        <article class="compare-slide" data-slide-index="${idx}" aria-label="${item.category} (${idx + 1} of ${COMPARISONS.length})">
          <div class="compare-card">
            <div class="compare-card-head">
              <div class="compare-head-half is-turnkey">
                <span class="compare-head-icon" aria-hidden="true">✕</span>
                <span>Turnkey Quote</span>
              </div>
              <div class="compare-vs-badge" aria-hidden="true">VS</div>
              <div class="compare-head-half is-gnome">
                <span class="compare-head-icon" aria-hidden="true">✓</span>
                <span>Electric Gnome</span>
              </div>
            </div>

            <div class="compare-split">
              <div class="compare-side is-turnkey">
                <div>
                  <h3 class="compare-side-title">${item.turnkeyTitle}</h3>
                  <p class="compare-side-body">${item.turnkeyBody}</p>
                </div>
                <span class="mono compare-chip is-turnkey">${item.turnkeyChip}</span>
              </div>

              <div class="compare-side is-gnome">
                <div>
                  <h3 class="compare-side-title">${item.gnomeTitle}</h3>
                  <p class="compare-side-body">${item.gnomeBody}</p>
                </div>
                <span class="mono compare-chip is-gnome">${item.gnomeChip}</span>
              </div>
            </div>
          </div>
        </article>
      `
      ).join('')}
    </div>

    <div class="compare-footer-cue" id="compare-footer-cue">
      <span class="mono">← Swipe cards to compare all 5 categories →</span>
    </div>
  `;

  const viewport = document.getElementById('compare-viewport');
  const slides = Array.from(viewport.querySelectorAll('.compare-slide'));
  const prevBtn = document.getElementById('compare-prev');
  const nextBtn = document.getElementById('compare-next');
  const counterEl = document.getElementById('compare-counter');
  const catEl = document.getElementById('compare-active-cat');
  const progressWrap = document.getElementById('compare-progress');
  const segs = Array.from(progressWrap.querySelectorAll('[data-dot-index]'));
  const footerCue = document.getElementById('compare-footer-cue');

  let activeIndex = 0;

  function updateUI(index) {
    const clamped = Math.max(0, Math.min(COMPARISONS.length - 1, index));
    activeIndex = clamped;
    const item = COMPARISONS[clamped];
    counterEl.textContent = `${item.num} / 0${COMPARISONS.length}`;
    catEl.textContent = item.category;
    prevBtn.disabled = clamped === 0;
    nextBtn.disabled = clamped === COMPARISONS.length - 1;
    segs.forEach((seg, i) => {
      const isAct = i === clamped;
      seg.classList.toggle('is-active', isAct);
      seg.classList.toggle('is-passed', i < clamped);
      seg.setAttribute('aria-selected', String(isAct));
    });
    if (footerCue && clamped > 0) {
      footerCue.classList.add('is-swiped');
    }
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(COMPARISONS.length - 1, index));
    const target = slides[clamped];
    if (!target) return;
    // Scroll slide into center cleanly without jumping page vertically
    const targetLeft =
      target.offsetLeft - (viewport.clientWidth - target.clientWidth) / 2;
    viewport.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    updateUI(clamped);
  }

  prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
  nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));

  progressWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dot-index]');
    if (!btn) return;
    goToSlide(Number(btn.dataset.dotIndex));
  });

  // Sync active slide accurately using slide centers during native touch swipe
  let scrollRaf = null;
  viewport.addEventListener(
    'scroll',
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        const center = viewport.scrollLeft + viewport.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        slides.forEach((slide, i) => {
          const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
          const dist = Math.abs(slideCenter - center);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = i;
          }
        });
        if (closestIdx !== activeIndex) updateUI(closestIdx);
      });
    },
    { passive: true }
  );

  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeIndex - 1);
    }
  });

  // Mouse drag-to-swipe for desktop browsers
  let isPointerDown = false;
  let startX = 0;
  let startScrollLeft = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    isPointerDown = true;
    startX = e.clientX;
    startScrollLeft = viewport.scrollLeft;
    viewport.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - startX;
    viewport.scrollLeft = startScrollLeft - dx;
  });

  window.addEventListener('pointerup', (e) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    viewport.classList.remove('is-dragging');
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 45) {
      goToSlide(activeIndex + (dx < 0 ? 1 : -1));
    } else {
      goToSlide(activeIndex);
    }
  });

  updateUI(0);
  return { goToSlide };
}
