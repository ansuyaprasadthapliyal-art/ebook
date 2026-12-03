// Ultra-lightweight Auth Gate handler (< 2 KB) so unauthenticated / does not parse 1.5 MB of storefront JS
export function initAuthGateLite() {
  const btn = document.getElementById('google-oauth-popup-btn');
  const label = document.getElementById('google-submit-btn-text');
  const errEl = document.getElementById('google-auth-error');
  if (!btn || btn.dataset.lireaLiteBound) return;
  btn.dataset.lireaLiteBound = '1';

  const showError = (msg) => {
    if (!errEl) return;
    if (!msg) {
      errEl.setAttribute('hidden', '');
      errEl.textContent = '';
    } else {
      errEl.textContent = msg;
      errEl.removeAttribute('hidden');
    }
  };

  btn.onclick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    showError('');
    btn.disabled = true;
    btn.style.opacity = '0.72';
    if (label) label.textContent = 'Connecting to Google...';

    try {
      try {
        sessionStorage.setItem('lirea_oauth_return_state_v1', JSON.stringify({
          path: window.location.pathname || '/',
          search: window.location.search || ''
        }));
      } catch (_) {}

      const { supabase } = await import('./lib/supabase.js');
      if (!supabase || !supabase.auth) {
        throw new Error('Authentication client unavailable.');
      }

      const redirectTo = window.location.origin + (window.location.pathname || '/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
            access_type: 'offline'
          }
        }
      });

      if (error) throw error;
      if (data && data.url) {
        window.location.assign(data.url);
      }
    } catch (err) {
      btn.disabled = false;
      btn.style.opacity = '';
      if (label) label.textContent = 'Continue with Google';
      showError((err && err.message) || 'Could not start Google sign-in. Please try again.');
    }
  };
}
