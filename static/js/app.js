/* ═══════════════════════════════════════════════════════════
   app.js — Global state, router, API wrapper, init
   ═══════════════════════════════════════════════════════════ */

// ── GLOBAL STATE ──────────────────────────────────────────────
const state = {
  user:  null,     // { username }
  tasks: [],       // cached pending tasks
};

// ── ROUTER ────────────────────────────────────────────────────
function navigate(view) {
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.style.display = '';
  });
  const target = document.getElementById(`view-${view}`);
  if (target) {
    target.classList.add('active');
    if (view === 'dashboard') {
      loadTasks();
      updateGreeting();
    }
    if (view === 'plan') {
      generatePlan();
    }
  }
  closeAllPanels();
}

// ── API WRAPPER ───────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
  const res = await fetch(endpoint, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// ── GREETING ─────────────────────────────────────────────────
function updateGreeting() {
  const greetTimeEl = document.getElementById('greeting-time');
  const greetNameEl = document.getElementById('greeting-username');
  if (greetTimeEl) greetTimeEl.textContent = getGreeting();
  if (greetNameEl && state.user) greetNameEl.textContent = state.user.username;
}

// ── INIT ──────────────────────────────────────────────────────
async function init() {
  loadTheme();
  showLoading('Starting TaskMind AI…');
  try {
    const status = await apiFetch('/api/auth/status');
    if (status.logged_in) {
      state.user = { username: status.username };
      setAvatar(status.username);
      navigate('dashboard');
    } else {
      navigate('auth');
    }
  } catch {
    navigate('auth');
  } finally {
    hideLoading();
  }
}

function setAvatar(username) {
  const initials = (username || 'U').slice(0, 2).toUpperCase();
  const el = document.getElementById('avatar-initials');
  if (el) el.textContent = initials;
}

// Start on DOM ready
document.addEventListener('DOMContentLoaded', init);
