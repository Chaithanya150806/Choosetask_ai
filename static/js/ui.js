/* ═══════════════════════════════════════════════════════════
   ui.js — Toast, Loading, Theme, Panels, Modal helpers
   ═══════════════════════════════════════════════════════════ */

// ── TOAST ─────────────────────────────────────────────────────
const TOAST_ICONS = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };

function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${TOAST_ICONS[type] || 'ℹ️'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('exit');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

// ── LOADING ───────────────────────────────────────────────────
let _loadingCount = 0;
function showLoading(text = 'Loading…') {
  _loadingCount++;
  const overlay = document.getElementById('loading-overlay');
  const label   = overlay.querySelector('.loading-text');
  if (label) label.textContent = text;
  overlay.classList.remove('hidden');
}
function hideLoading() {
  _loadingCount = Math.max(0, _loadingCount - 1);
  if (_loadingCount === 0) {
    document.getElementById('loading-overlay').classList.add('hidden');
  }
}

// ── THEME ─────────────────────────────────────────────────────
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('taskmind_theme', theme);
  const icon  = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (theme === 'light') {
    if (icon)  icon.textContent  = '🌙';
    if (label) label.textContent = 'Dark Mode';
  } else {
    if (icon)  icon.textContent  = '☀️';
    if (label) label.textContent = 'Light Mode';
  }
}
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
}
function loadTheme() {
  setTheme(localStorage.getItem('taskmind_theme') || 'dark');
}

// ── PANELS ────────────────────────────────────────────────────
function togglePanel(panelId) {
  const panel    = document.getElementById(panelId);
  const backdrop = document.getElementById('panel-backdrop');
  if (!panel) return;
  const isOpen = panel.classList.contains('open');
  if (isOpen) {
    closeAllPanels();
  } else {
    closeAllPanels();
    panel.classList.add('open');
    backdrop.classList.remove('hidden');
    // ARIA
    const trigger = panelId === 'profile-panel'
      ? document.getElementById('profile-btn')
      : document.getElementById('menu-btn');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    // Load profile data if opening profile panel
    if (panelId === 'profile-panel') loadProfilePanel();
  }
}
function closeAllPanels() {
  document.querySelectorAll('.side-panel').forEach(p => p.classList.remove('open'));
  document.getElementById('panel-backdrop').classList.add('hidden');
  document.getElementById('history-section')?.classList.add('hidden');
  ['profile-btn','menu-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('aria-expanded', 'false');
  });
}

// ── MODALS ────────────────────────────────────────────────────
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('hidden');
  // Trap focus: focus first input
  setTimeout(() => {
    const first = modal.querySelector('input, button');
    if (first) first.focus();
  }, 100);
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('hidden');
}

// ── BUTTON LOADING STATE ──────────────────────────────────────
function setBtnLoading(btnId, loading) {
  const btn  = document.getElementById(btnId);
  if (!btn) return;
  const text = btn.querySelector('.btn-text');
  const ldr  = btn.querySelector('.btn-loader');
  if (loading) {
    btn.disabled = true;
    if (text) text.style.opacity = '0';
    if (ldr)  ldr.classList.remove('hidden');
  } else {
    btn.disabled = false;
    if (text) text.style.opacity = '1';
    if (ldr)  ldr.classList.add('hidden');
  }
}

// ── PASSWORD TOGGLE ───────────────────────────────────────────
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  // swap eye icon
  const svg = btn.querySelector('svg');
  if (svg && isHidden) {
    svg.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>`;
  } else if (svg) {
    svg.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
  }
}

// ── FORM ERROR HELPER ─────────────────────────────────────────
function showFormError(id, message) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}
function clearFormError(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ''; el.hidden = true; }
}

// ── DATE FORMATTING ───────────────────────────────────────────
function formatDeadline(dtStr) {
  if (!dtStr) return 'No deadline';
  try {
    const d = new Date(dtStr);
    return d.toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    });
  } catch { return dtStr; }
}

// Returns human-readable time remaining
function timeRemaining(dtStr) {
  if (!dtStr) return { text: 'Unknown', level: 'normal' };
  const now  = Date.now();
  const dl   = new Date(dtStr).getTime();
  const diff = dl - now;

  if (diff < 0) return { text: 'Overdue!', level: 'overdue' };
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const d = Math.floor(h / 24);

  let text, level;
  if (h < 1)        { text = `${m}m left`;           level = 'overdue'; }
  else if (h < 24)  { text = `${h}h ${m}m left`;     level = 'soon'; }
  else if (d < 3)   { text = `${d}d ${h%24}h left`;  level = 'soon'; }
  else              { text = `${d} days left`;        level = 'normal'; }

  return { text, level };
}

// Time-of-day greeting
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 21) return 'evening';
  return 'night';
}

// Stars for priority
function priorityStars(p) {
  return '⭐'.repeat(p) + '☆'.repeat(5 - p);
}

// Show history section
function showHistory() {
  const sec = document.getElementById('history-section');
  if (!sec) return;
  sec.classList.toggle('hidden');
  if (!sec.classList.contains('hidden')) loadHistory();
}

async function loadHistory() {
  const list = document.getElementById('history-list');
  if (!list) return;
  try {
    const data = await apiFetch('/api/tasks?completed=true');
    if (!data.length) {
      list.innerHTML = '<p style="font-size:0.82rem;color:var(--text-muted)">No completed tasks yet.</p>';
      return;
    }
    list.innerHTML = data.map(t => `
      <div class="history-item">
        <span>✅</span>
        <span>${escHtml(t.title)}</span>
      </div>
    `).join('');
  } catch {
    list.innerHTML = '<p style="font-size:0.82rem;color:var(--text-muted)">Unable to load history.</p>';
  }
}

async function loadProfilePanel() {
  try {
    const d = await apiFetch('/api/profile');
    const initials = (d.username || 'U').slice(0,2).toUpperCase();
    document.getElementById('profile-avatar-lg').textContent      = initials;
    document.getElementById('profile-username-display').textContent = d.username;
    document.getElementById('profile-dob-display').textContent    = `🎂 Born: ${d.date_of_birth}`;
    document.getElementById('profile-since-display').textContent  = `📅 Member since: ${d.member_since}`;
    document.getElementById('profile-completed-num').textContent  = d.completed_tasks;
    document.getElementById('profile-pending-num').textContent    = d.pending_tasks;
  } catch { /* ignore */ }
}

// Escape HTML to prevent XSS
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
