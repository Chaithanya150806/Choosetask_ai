/* ═══════════════════════════════════════════════════════════
   auth.js — Login, Signup, Logout, Tab switching
   ═══════════════════════════════════════════════════════════ */

function switchAuthTab(tab) {
  const loginForm   = document.getElementById('form-login');
  const signupForm  = document.getElementById('form-signup');
  const loginTab    = document.getElementById('tab-login');
  const signupTab   = document.getElementById('tab-signup');

  clearFormError('login-error');
  clearFormError('signup-error');

  if (tab === 'login') {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginTab.setAttribute('aria-selected', 'true');
    signupTab.setAttribute('aria-selected', 'false');
  } else {
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupTab.setAttribute('aria-selected', 'true');
    loginTab.setAttribute('aria-selected', 'false');
  }
}

// ── LOGIN ─────────────────────────────────────────────────────
async function handleLogin(event) {
  event.preventDefault();
  clearFormError('login-error');

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  if (!username || !password) {
    showFormError('login-error', 'Please fill in all fields.');
    return;
  }

  setBtnLoading('btn-login', true);
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    state.user = { username: data.username };
    setAvatar(data.username);
    showToast(`Welcome back, ${data.username}! 👋`, 'success');
    navigate('dashboard');
    document.getElementById('form-login').reset();
  } catch (err) {
    showFormError('login-error', err.message || 'Login failed. Please try again.');
  } finally {
    setBtnLoading('btn-login', false);
  }
}

// ── SIGNUP ────────────────────────────────────────────────────
async function handleSignup(event) {
  event.preventDefault();
  clearFormError('signup-error');

  const username      = document.getElementById('signup-username').value.trim();
  const password      = document.getElementById('signup-password').value;
  const date_of_birth = document.getElementById('signup-dob').value;

  if (!username || !password || !date_of_birth) {
    showFormError('signup-error', 'Please fill in all fields.');
    return;
  }
  if (username.length < 3) {
    showFormError('signup-error', 'Username must be at least 3 characters.');
    return;
  }
  if (password.length < 6) {
    showFormError('signup-error', 'Password must be at least 6 characters.');
    return;
  }

  setBtnLoading('btn-signup', true);
  try {
    const data = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, password, date_of_birth }),
    });
    state.user = { username: data.username };
    setAvatar(data.username);
    showToast(`Account created! Welcome, ${data.username}! 🎉`, 'success');
    navigate('dashboard');
    document.getElementById('form-signup').reset();
  } catch (err) {
    showFormError('signup-error', err.message || 'Signup failed. Please try again.');
  } finally {
    setBtnLoading('btn-signup', false);
  }
}

// ── LOGOUT ────────────────────────────────────────────────────
async function handleLogout() {
  closeAllPanels();
  showLoading('Logging out…');
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch { /* ignore */ }
  state.user  = null;
  state.tasks = [];
  hideLoading();
  showToast('Logged out successfully. See you soon! 👋', 'info');
  navigate('auth');
}
