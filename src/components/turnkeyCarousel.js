/**
 * Swipeable Left/Right Split Turnkey Comparison Carousel
 * Compact horizontal scroll-snap deck with touch swipe, mouse drag,
 * Prev/Next controls, and live slide indicators.
 */

const COMPARISONS = [
  {
    num: '01',
    category: 'Entry Cost & Financing',
    turnkeyTitle: '$38K–$65K All-or-Nothing',
    turnkeyBody:
      'Huge lump-sum quotes padded with 25–35% hidden loan dealer fees or 25-year leases that complicate selling your home.',
    gnomeTitle: 'Start at $3,250 · Zero Dealer Fees',
    gnomeBody:
      'Transparent line-item hardware + local labor. Start with a Spark Cart or EV Solar ($9.4K) and scale on your own cash-flow timeline.',
  },
  {
    num: '02',
    category: 'Blackout & Storm Power',
    turnkeyTitle: 'Shuts Off When the Grid Drops',
    turnkeyBody:
      'Standard grid-tied string & microinverter installs go dark in an outage unless you bolt on a $14,000+ proprietary battery wall.',
    gnomeTitle: 'Battery-Native From Day 1',
    gnomeBody:
      'Every modular hybrid inverter runs solar + 48V LiFePO4 storage natively with <10ms automatic switchover during Wisconsin storms.',
  },
  {
    num: '03',
    category: 'Adding Capacity Later',
    turnkeyTitle: 'Locked & Painful to Expand',
    turnkeyBody:
      'Closed cloud ecosystems and proprietary microinverters often force separate sub-systems or full swaps when you add an EV or heat pump.',
    gnomeTitle: 'Open 48V Bus · Plug & Stack',
    gnomeBody:
      'Standard 48V server-rack batteries + MC4 solar strings. Slide another 5.12 kWh brick into the rack or add a carport string in an afternoon.',
  },
  {
    num: '04',
    category: 'Long-Term Serviceability',
    turnkeyTitle: 'Orphaned Proprietary Walls',
    turnkeyBody:
      'If a national sales dealer folds or sunsets an app/battery generation, you are stuck with sealed hardware nobody local can service.',
    gnomeTitle: '15-Minute Module Swaps',
    gnomeBody:
      'Field-serviceable hybrid inverters, breakers, and rack modules. Swap or expand any single brick cleanly without disturbing the rest of the array.',
  },
  {
    num: '05',
    category: 'Speed to Power',
    turnkeyTitle: '3–6 Months in Utility Queues',
    turnkeyBody:
      'Months waiting on utility engineering reviews, meter swaps, and permission-to-operate emails before a single watt ever flows.',
    gnomeTitle: 'Generate & Charge Immediately',
    gnomeBody:
      'Off-grid Spark Cart and EV Solar setups make power on Day 1—zero utility bottleneck holding your panels or EV miles hostage.',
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
        <span class="mono compare-hint" aria-hidden="true">Swipe ↔</span>
        <button type="button" class="compare-nav-btn" id="compare-prev" aria-label="Previous comparison">←</button>
        <button type="button" class="compare-nav-btn" id="compare-next" aria-label="Next comparison">→</button>
      </div>
    </div>

    <div class="compare-viewport" id="compare-viewport" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Traditional Turnkey vs Electric Gnome Modular">
      ${COMPARISONS.map(
        (item, idx) => `
        <article class="compare-slide" data-slide-index="${idx}" aria-label="${item.category} (${idx + 1} of ${COMPARISONS.length})">
          <div class="compare-split">
            <div class="compare-side is-turnkey">
              <span class="mono compare-side-label">Traditional “Turnkey”</span>
              <h3 class="compare-side-title">${item.turnkeyTitle}</h3>
              <p class="compare-side-body">${item.turnkeyBody}</p>
            </div>

            <div class="compare-vs-badge" aria-hidden="true">VS</div>

            <div class="compare-side is-gnome">
              <span class="mono compare-side-label">Electric Gnome Modular</span>
              <h3 class="compare-side-title">${item.gnomeTitle}</h3>
              <p class="compare-side-body">${item.gnomeBody}</p>
            </div>
          </div>
        </article>
      `
      ).join('')}
    </div>

    <div class="compare-dots" id="compare-dots" role="tablist" aria-label="Comparison topics">
      ${COMPARISONS.map(
        (item, idx) => `
        <button
          type="button"
          class="compare-dot ${idx === 0 ? 'is-active' : ''}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          aria-label="Slide ${idx + 1}: ${item.category}"
          data-dot-index="${idx}"
        >
          <span class="compare-dot-pip"></span>
          <span class="compare-dot-label">${item.category}</span>
        </button>
      `
      ).join('')}
    </div>
  `;

  const viewport = document.getElementById('compare-viewport');
  const prevBtn = document.getElementById('compare-prev');
  const nextBtn = document.getElementById('compare-next');
  const counterEl = document.getElementById('compare-counter');
  const catEl = document.getElementById('compare-active-cat');
  const dotsWrap = document.getElementById('compare-dots');
  const dots = Array.from(dotsWrap.querySelectorAll('[data-dot-index]'));

  let activeIndex = 0;

  function updateUI(index) {
    const clamped = Math.max(0, Math.min(COMPARISONS.length - 1, index));
    activeIndex = clamped;
    const item = COMPARISONS[clamped];
    counterEl.textContent = `${item.num} / 0${COMPARISONS.length}`;
    catEl.textContent = item.category;
    prevBtn.disabled = clamped === 0;
    nextBtn.disabled = clamped === COMPARISONS.length - 1;
    dots.forEach((dot, i) => {
      const isAct = i === clamped;
      dot.classList.toggle('is-active', isAct);
      dot.setAttribute('aria-selected', String(isAct));
    });
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(COMPARISONS.length - 1, index));
    const width = viewport.clientWidth || 1;
    viewport.scrollTo({ left: clamped * width, behavior: 'smooth' });
    updateUI(clamped);
  }

  prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
  nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));

  dotsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dot-index]');
    if (!btn) return;
    goToSlide(Number(btn.dataset.dotIndex));
  });

  // Sync indicator as user swipes or scrolls horizontally
  let scrollRaf = null;
  viewport.addEventListener(
    'scroll',
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        const width = viewport.clientWidth || 1;
        const idx = Math.round(viewport.scrollLeft / width);
        if (idx !== activeIndex) updateUI(idx);
      });
    },
    { passive: true }
  );

  // Keyboard arrow navigation when focused
  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeIndex - 1);
    }
  });

  // Mouse drag-to-swipe support for desktop users
  let isPointerDown = false;
  let startX = 0;
  let startScrollLeft = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return; // Native touch scroll-snap handles mobile smoothly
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
    if (Math.abs(dx) > 40) {
      goToSlide(activeIndex + (dx < 0 ? 1 : -1));
    } else {
      goToSlide(activeIndex);
    }
  });

  updateUI(0);
  return { goToSlide };
}
