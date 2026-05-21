import { login, logout, tryRefresh, hasToken } from './api.js';

const loginScreen = document.getElementById('login-screen');
const dashboard   = document.getElementById('dashboard');
const loading     = document.getElementById('loading');
const loginForm   = document.getElementById('login-form');
const loginError  = document.getElementById('login-error');
const loginBtn    = document.getElementById('login-btn');
const logoutBtn   = document.getElementById('logout-btn');

export async function initAuth() {
  const refreshed = await tryRefresh();
  loading.classList.add('hidden');

  if (refreshed) {
    showDashboard();
  } else {
    showLogin();
  }
}

export function showLogin() {
  loginScreen.classList.remove('hidden');
  dashboard.classList.add('hidden');
}

export function showDashboard() {
  loginScreen.classList.add('hidden');
  dashboard.classList.remove('hidden');
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in...';

  try {
    await login(
      document.getElementById('username').value.trim(),
      document.getElementById('password').value,
    );
    showDashboard();
    window.dispatchEvent(new Event('auth:login'));
  } catch (err) {
    loginError.textContent = err.message;
    loginError.classList.remove('hidden');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign in';
  }
});

logoutBtn.addEventListener('click', async () => {
  await logout();
  showLogin();
});

window.addEventListener('auth:expired', showLogin);

initAuth();
