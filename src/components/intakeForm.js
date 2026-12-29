import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { SE_WI_COUNTIES, TIERS } from '../data/catalog.js';
import {
  auth,
  db,
  getStandaloneBrowserUrl,
  handleFirestoreError,
  isEmbeddedPreview,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase.js';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

function formatBuildBrief(record) {
  const trackLabel =
    record.track === 'certified'
      ? 'UL-Certified (UL 9540 / Grid-Tie Upgrade Ready)'
      : 'Off-Grid Value (Non-Certified LiFePO4)';

  return [
    '=== ELECTRIC GNOME · SE WISCONSIN MODULAR BUILD SHEET ===',
    `Homeowner / Contact : ${record.name}`,
    `Email / Phone       : ${record.contact}`,
    `County              : ${record.county}`,
    `Starting Package    : ${record.tierName}`,
    `Battery Track       : ${trackLabel}`,
    `Est. Net Installed  : ${usd.format(record.estimatedNetCost || 0)}`,
    `Est. Year-1 Savings : ${usd.format(record.estimatedYear1Savings || 0)}/yr`,
    `Future Goal         : ${record.goal}`,
    `Notes               : ${record.notes || 'None'}`,
    '=========================================================',
  ].join('\n');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function initIntakeForm() {
  const form = document.getElementById('planner-form');
  const countySelect = document.getElementById('planner-county');
  const tierSelect = document.getElementById('planner-tier');
  const trackSelect = document.getElementById('planner-track');
  const notesInput = document.getElementById('planner-notes');
  const nameInput = document.getElementById('planner-name');
  const contactInput = document.getElementById('planner-contact');
  const submitBtn = document.getElementById('planner-submit-btn');
  const statusEl = document.getElementById('planner-status');
  const authBarEl = document.getElementById('planner-auth-bar');
  const savedBoxEl = document.getElementById('planner-saved-box');
  const savedListEl = document.getElementById('planner-saved-list');
  const pipelineSummaryEl = document.getElementById('planner-pipeline-summary');

  if (!form || !countySelect || !tierSelect || !trackSelect) return null;

  const estimateState = {
    estimatedNetCost: 11200,
    estimatedYear1Savings: 2050,
    customBuildLabel: '',
  };

  function renderPipelineSummary() {
    if (!pipelineSummaryEl) return;
    const tier = TIERS.find((t) => t.id === tierSelect.value) || TIERS[1];
    const trackShort = trackSelect.value === 'certified' ? 'UL-Certified (Grid-Ready)' : 'Off-Grid Value';
    const costLabel =
      !estimateState.customBuildLabel && tier.isUltra
        ? `${usd.format(estimateState.estimatedNetCost)}–???`
        : `${usd.format(estimateState.estimatedNetCost)} net`;
    const packagePill = estimateState.customBuildLabel
      ? `<strong>Build Items</strong> · ${escapeHtml(estimateState.customBuildLabel)}`
      : `<strong>${escapeHtml(tier.code)}</strong> · ${escapeHtml(tier.name)}`;
    pipelineSummaryEl.innerHTML = `
      <span class="pipe-pill">${packagePill}</span>
      <span class="pipe-sep">→</span>
      <span class="pipe-pill">${escapeHtml(trackShort)}</span>
      <span class="pipe-sep">→</span>
      <span class="pipe-pill is-accent">${costLabel}${
        estimateState.estimatedYear1Savings > 0
          ? ` · ${usd.format(estimateState.estimatedYear1Savings)}${tier.isUltra && !estimateState.customBuildLabel ? '+' : ''}/yr saved`
          : ''
      }</span>
    `;
  }

  countySelect.innerHTML = SE_WI_COUNTIES.map(
    (county) => `<option value="${county}">${county}</option>`
  ).join('');

  tierSelect.innerHTML = TIERS.map(
    (t) => `<option value="${t.id}">${t.code} · ${t.name}</option>`
  ).join('');
  tierSelect.value = 'ev-solar';

  function updateDefaultEstimate() {
    const tier = TIERS.find((t) => t.id === tierSelect.value) || TIERS[1];
    estimateState.estimatedNetCost =
      trackSelect.value === 'certified' ? tier.priceCertified : tier.priceOffgrid;
    renderPipelineSummary();
  }

  tierSelect.addEventListener('change', updateDefaultEstimate);
  trackSelect.addEventListener('change', updateDefaultEstimate);
  renderPipelineSummary();

  function showStatus(message, type = 'info', includeBrowserLink = false) {
    if (!statusEl) return;
    statusEl.className = `planner-status is-visible is-${type}`;
    statusEl.innerHTML = escapeHtml(message);
    if (includeBrowserLink) {
      const linkWrap = document.createElement('div');
      linkWrap.style.marginTop = '0.5rem';
      const a = document.createElement('a');
      a.href = getStandaloneBrowserUrl();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-secondary-dark btn-sm';
      a.textContent = 'Open in Browser to Sign In';
      linkWrap.appendChild(a);
      statusEl.appendChild(linkWrap);
    }
  }

  function clearStatus() {
    if (!statusEl) return;
    statusEl.className = 'planner-status';
    statusEl.innerHTML = '';
  }

  function renderAuthBar(user) {
    if (!authBarEl) return;
    if (user) {
      authBarEl.innerHTML = `
        <div class="planner-user-info">
          <span class="mono" style="font-size: 0.74rem; color: var(--spruce-700); text-transform: uppercase; letter-spacing: 0.08em;">Signed In</span>
          <strong>${escapeHtml(user.displayName || user.email || 'Homeowner')}</strong>
        </div>
        <button type="button" class="btn btn-secondary-light btn-sm" id="planner-signout-btn">Sign Out</button>
      `;
      const signOutBtn = document.getElementById('planner-signout-btn');
      if (signOutBtn) {
        signOutBtn.addEventListener('click', async () => {
          try {
            await signOutUser();
            clearStatus();
          } catch (err) {
            showStatus(err?.message || 'Unable to sign out right now.', 'error');
          }
        });
      }
      if (nameInput && !nameInput.value && user.displayName) {
        nameInput.value = user.displayName.slice(0, 100);
      }
      if (contactInput && !contactInput.value && user.email) {
        contactInput.value = user.email.slice(0, 150);
      }
    } else {
      const embeddedNote = isEmbeddedPreview()
        ? `<a href="${escapeHtml(getStandaloneBrowserUrl())}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary-light btn-sm">Open in Browser to Sign In</a>`
        : `<button type="button" class="btn btn-secondary-light btn-sm" id="planner-signin-btn">Sign in with Google</button>`;

      authBarEl.innerHTML = `
        <div class="planner-user-info">
          <span style="font-size: 0.84rem; color: var(--ink-dark-muted);">Sign in with Google when you save so your build sheets stay synced to your account.</span>
        </div>
        ${embeddedNote}
      `;
      const signInBtn = document.getElementById('planner-signin-btn');
      if (signInBtn) {
        signInBtn.addEventListener('click', async () => {
          clearStatus();
          try {
            await signInWithGoogle();
          } catch (err) {
            const code = err?.code || '';
            const needsBrowser = POPUP_FALLBACK_CODES.has(code) || isEmbeddedPreview();
            showStatus(
              'Google Sign-In did not complete in this window. Try again or open the site directly in your browser.',
              'error',
              needsBrowser
            );
          }
        });
      }
    }
  }

  function renderSavedSheets(docs) {
    if (!savedBoxEl || !savedListEl) return;
    if (!docs.length) {
      savedBoxEl.classList.remove('is-visible');
      savedListEl.innerHTML = '';
      return;
    }

    savedBoxEl.classList.add('is-visible');
    savedListEl.innerHTML = docs
      .map((item) => {
        const trackLabel = item.track === 'certified' ? 'UL-Certified (Grid-Ready)' : 'Off-Grid Value';
        return `
          <article class="saved-sheet-card" data-sheet-id="${escapeHtml(item.id)}">
            <div class="saved-sheet-top">
              <div>
                <div class="mono saved-sheet-meta">${escapeHtml(item.county)} · ${escapeHtml(trackLabel)}</div>
                <h4>${escapeHtml(item.tierName)}</h4>
              </div>
              <div class="saved-sheet-cost">
                <span class="mono">${usd.format(item.estimatedNetCost || 0)}</span>
                <small>Est. ${usd.format(item.estimatedYear1Savings || 0)}/yr saved</small>
              </div>
            </div>
            <p class="saved-sheet-goal">Goal: ${escapeHtml(item.goal)}</p>
            ${item.notes ? `<p class="saved-sheet-notes">${escapeHtml(item.notes)}</p>` : ''}
            <div class="saved-sheet-actions">
              <button type="button" class="btn btn-secondary-dark btn-sm" data-copy-sheet="${escapeHtml(item.id)}">
                Copy Build Sheet
              </button>
              <button type="button" class="btn btn-secondary-dark btn-sm" data-delete-sheet="${escapeHtml(item.id)}">
                Remove
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    savedListEl.querySelectorAll('[data-copy-sheet]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const match = docs.find((d) => d.id === btn.dataset.copySheet);
        if (!match) return;
        try {
          await navigator.clipboard.writeText(formatBuildBrief(match));
          const orig = btn.textContent;
          btn.textContent = 'Copied ✓';
          setTimeout(() => {
            btn.textContent = orig;
          }, 1800);
        } catch {
          showStatus('Clipboard copy blocked in this browser window.', 'info');
        }
      });
    });

    savedListEl.querySelectorAll('[data-delete-sheet]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteSheet;
        if (!id) return;
        btn.disabled = true;
        try {
          await deleteDoc(doc(db, 'buildSheets', id));
        } catch (err) {
          btn.disabled = false;
          try {
            handleFirestoreError(err, OperationType.DELETE, `buildSheets/${id}`);
          } catch {
            showStatus('Unable to remove this build sheet right now.', 'error');
          }
        }
      });
    });
  }

  let unsubscribeSheets = null;

  onAuthStateChanged(auth, (user) => {
    if (unsubscribeSheets) {
      unsubscribeSheets();
      unsubscribeSheets = null;
    }

    renderAuthBar(user);

    if (!user) {
      renderSavedSheets([]);
      return;
    }

    const q = query(collection(db, 'buildSheets'), where('ownerId', '==', user.uid));
    unsubscribeSheets = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
            const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
            return tb - ta;
          });
        renderSavedSheets(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'buildSheets');
        } catch {
          showStatus('Could not load your saved build sheets right now.', 'error');
        }
      }
    );
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearStatus();

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim().slice(0, 100);
    const contact = String(data.get('contact') || '').trim().slice(0, 150);
    const county = String(data.get('county') || '').trim().slice(0, 40);
    const tierId = String(data.get('tier') || 'ev-solar');
    const track = String(data.get('track') || 'certified');
    const goal = String(data.get('goal') || '').trim().slice(0, 120);
    const notes = String(data.get('notes') || '').trim().slice(0, 1000);

    if (!name || !contact) {
      showStatus('Please enter your name and email or phone number.', 'error');
      return;
    }

    const tier = TIERS.find((t) => t.id === tierId) || TIERS[1];

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving Build Sheet…';
    }

    try {
      let user = auth.currentUser;
      if (!user) {
        user = await signInWithGoogle();
        if (!user) return;
      }

      const payload = {
        ownerId: user.uid,
        ownerEmail: String(user.email || '').slice(0, 150),
        name,
        contact,
        county,
        tierId: tier.id,
        tierName: `${tier.code} · ${tier.name}`,
        track: track === 'offgrid' ? 'offgrid' : 'certified',
        goal,
        notes,
        estimatedNetCost: Math.max(0, Math.min(250000, Math.round(Number(estimateState.estimatedNetCost) || 0))),
        estimatedYear1Savings: Math.max(
          0,
          Math.min(50000, Math.round(Number(estimateState.estimatedYear1Savings) || 0))
        ),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'buildSheets'), payload);
      showStatus(
        `Saved your ${tier.name} build sheet for ${county}. You can review or copy it below anytime.`,
        'success'
      );
      if (notesInput) notesInput.value = '';
    } catch (err) {
      const code = err?.code || '';
      if (POPUP_FALLBACK_CODES.has(code)) {
        showStatus(
          'Please sign in with Google to save your build sheet. If the popup was blocked, open this page in a browser tab.',
          'error',
          true
        );
      } else {
        try {
          handleFirestoreError(err, OperationType.CREATE, 'buildSheets');
        } catch {
          showStatus(
            'Could not save your build sheet right now. Please try again in a moment.',
            'error',
            isEmbeddedPreview()
          );
        }
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save My Modular Build Sheet';
      }
    }
  });

  return {
    syncFromCalculator({ tierId, track, netCost, year1Savings, isCustomBuild, tierName }) {
      if (tierId) tierSelect.value = tierId;
      if (track) trackSelect.value = track;
      if (typeof netCost === 'number') estimateState.estimatedNetCost = netCost;
      if (typeof year1Savings === 'number') estimateState.estimatedYear1Savings = year1Savings;
      estimateState.customBuildLabel = isCustomBuild ? tierName.replace(/^Custom Build\s*\((.*)\)$/, '$1') : '';
      renderPipelineSummary();
    },
    prefill({ tierId, track, monthlyBill, weeklyMiles, netCost, year1Savings, customSummary }) {
      if (tierId) tierSelect.value = tierId;
      if (track) trackSelect.value = track;
      if (typeof netCost === 'number') estimateState.estimatedNetCost = netCost;
      if (typeof year1Savings === 'number') estimateState.estimatedYear1Savings = year1Savings;
      if (customSummary) {
        estimateState.customBuildLabel = 'Custom Stack';
      } else {
        estimateState.customBuildLabel = '';
      }
      renderPipelineSummary();
      if (notesInput) {
        if (customSummary) {
          notesInput.value = `Custom Build Items: ${customSummary}. Est. net cost ~$${netCost.toLocaleString()} (~$${monthlyBill}/mo We Energies bill, ${weeklyMiles} mi/wk driving).`.slice(
            0,
            980
          );
        } else {
          notesInput.value = `Configured via calculator: ~$${monthlyBill}/mo We Energies bill, ${weeklyMiles} mi/wk driving. Est. net system ~$${netCost.toLocaleString()}, est. Year-1 savings ~$${year1Savings.toLocaleString()}/yr.`;
        }
      }
    },
  };
}
