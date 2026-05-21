import { postJSON, logout } from '../api.js';

export async function renderSettings(el) {
  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Account &amp; session management</p>
    </div>

    <div class="settings-panel">
      <div class="panel">
        <div class="panel-title">Change Password</div>
        <p class="settings-info">Minimum 12 characters. Changing password invalidates existing refresh tokens.</p>

        <form id="pw-form">
          <div class="field">
            <label for="cur-pw">Current Password</label>
            <input id="cur-pw" type="password" autocomplete="current-password" required />
          </div>
          <div class="field">
            <label for="new-pw">New Password</label>
            <input id="new-pw" type="password" autocomplete="new-password" required minlength="12" />
          </div>
          <div class="field">
            <label for="new-pw2">Confirm New Password</label>
            <input id="new-pw2" type="password" autocomplete="new-password" required minlength="12" />
          </div>
          <div id="pw-msg" class="hidden error-msg"></div>
          <button type="submit" class="btn-save" id="pw-btn">Update Password</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const curPw  = document.getElementById('cur-pw').value;
    const newPw  = document.getElementById('new-pw').value;
    const newPw2 = document.getElementById('new-pw2').value;
    const msg    = document.getElementById('pw-msg');
    const btn    = document.getElementById('pw-btn');

    msg.classList.add('hidden');

    if (newPw !== newPw2) {
      msg.textContent = 'Passwords do not match';
      msg.classList.remove('hidden');
      return;
    }

    btn.disabled = true; btn.textContent = 'Saving...';
    try {
      await postJSON('/auth/settings/password', { currentPassword: curPw, newPassword: newPw });
      msg.style.cssText = 'background:rgba(0,230,118,0.08);border-color:rgba(0,230,118,0.2);color:var(--green)';
      msg.textContent = 'Password updated. You will be logged out.';
      msg.classList.remove('hidden');
      setTimeout(() => { logout(); window.location.href = '/'; }, 2000);
    } catch (err) {
      msg.style.cssText = '';
      msg.textContent = err.message;
      msg.classList.remove('hidden');
    } finally {
      btn.disabled = false; btn.textContent = 'Update Password';
    }
  });
}
