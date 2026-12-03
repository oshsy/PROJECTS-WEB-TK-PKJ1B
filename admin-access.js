(function () {
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbxPGwUNX0DYEB6pENGRlfnozt4x0N7SmAday9Uslam_MvEz5ZXxWhRnYc4qQrV94iWe/exec';
  var TOKEN_KEY = 'ba_admin_session_token';
  var isAdminPage = location.pathname.toLowerCase().indexOf('admin') !== -1;

  function unlockDashboard() {
    var st = document.getElementById('ba-auth-lock-style');
    if (st) st.remove();
    var gate = document.getElementById('ba-server-login-gate');
    if (gate) gate.remove();
    document.documentElement.style.visibility = 'visible';
    try { window.dispatchEvent(new Event('ba_admin_authenticated')); } catch (e) {}
  }

  function showLoginGate(errorMsg, redirectToAdmin) {
    document.documentElement.style.visibility = 'visible';
    function renderGate() {
      var existing = document.getElementById('ba-server-login-gate');
      if (existing) existing.remove();

      var gate = document.createElement('div');
      gate.id = 'ba-server-login-gate';
      gate.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:"Plus Jakarta Sans",sans-serif;';
      if (isAdminPage) {
        gate.style.background = 'linear-gradient(135deg,#0f766e,#065f46)';
      }

      gate.innerHTML =
        '<div style="background:#fff;max-width:390px;width:100%;border-radius:24px;padding:30px;box-shadow:0 25px 50px -12px rgba(0,0,0,.35);">' +
          '<div style="width:48px;height:48px;border-radius:14px;background:#ccfbf1;color:#0f766e;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:14px;">🔒</div>' +
          '<h2 style="margin:0 0 6px;font-size:19px;font-weight:800;color:#1e293b;">Login Admin Terproteksi</h2>' +
          '<p style="margin:0 0 18px;font-size:12.5px;color:#64748b;line-height:1.5;">Masukkan password server untuk membuka panel pengelolaan website &amp; data PPDB.</p>' +
          (errorMsg ? '<div style="background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;padding:10px 12px;border-radius:12px;font-size:12px;font-weight:600;margin-bottom:14px;">' + errorMsg + '</div>' : '') +
          '<form id="ba-gate-form">' +
            '<input id="ba-gate-pass" type="password" required placeholder="Password Admin..." autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:12px 14px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:14px;margin-bottom:12px;outline:none;">' +
            '<button id="ba-gate-btn" type="submit" style="width:100%;padding:12px;border:none;border-radius:12px;background:#0d9488;color:#fff;font-weight:700;font-size:13.5px;cursor:pointer;">Masuk Dashboard</button>' +
          '</form>' +
          '<button type="button" id="ba-gate-close" style="display:block;width:100%;background:none;border:none;text-align:center;margin-top:14px;font-size:12px;color:#64748b;cursor:pointer;font-weight:600;">← Kembali ke Beranda</button>' +
        '</div>';

      document.body.appendChild(gate);
      var input = document.getElementById('ba-gate-pass');
      var form = document.getElementById('ba-gate-form');
      var btn = document.getElementById('ba-gate-btn');
      var closeBtn = document.getElementById('ba-gate-close');
      if (input) input.focus();

      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          if (isAdminPage) {
            location.href = 'index.html';
          } else {
            gate.remove();
            if (location.hash === '#login-admin') {
              history.replaceState(null, '', location.pathname + location.search);
            }
          }
        });
      }

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pwd = input.value;
        if (!pwd) return;
        btn.disabled = true;
        btn.textContent = 'Memverifikasi ke Server...';

        fetch(GAS_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'admin_login', password: pwd })
        })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok && res.token) {
            sessionStorage.setItem(TOKEN_KEY, res.token);
            if (redirectToAdmin && !isAdminPage) {
              location.href = 'admin.html';
            } else {
              unlockDashboard();
            }
          } else {
            showLoginGate((res && res.error) ? res.error : 'Login gagal.', redirectToAdmin);
          }
        })
        .catch(function () {
          showLoginGate('Gagal terhubung ke server Google Apps Script.', redirectToAdmin);
        });
      });
    }

    if (document.body) renderGate();
    else document.addEventListener('DOMContentLoaded', renderGate);
  }

  window.openAdminLoginModal = function () {
    var tok = sessionStorage.getItem(TOKEN_KEY);
    if (tok) {
      location.href = 'admin.html';
      return;
    }
    showLoginGate('', true);
  };

  // JIKA BUKAN HALAMAN ADMIN (index.html / ppdb_form.html): bebaskan halaman utama
  if (!isAdminPage) {
    document.documentElement.style.visibility = 'visible';

    function checkHashTrigger() {
      if (location.hash === '#login-admin') {
        window.openAdminLoginModal();
      }
    }

    window.addEventListener('hashchange', checkHashTrigger);
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('a[href$="#login-admin"], a[href="admin.html"], [data-admin-login]');
      if (trigger) {
        e.preventDefault();
        window.openAdminLoginModal();
      }
    });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', checkHashTrigger);
    } else {
      checkHashTrigger();
    }
    return;
  }

  // KHUSUS HALAMAN ADMIN (admin.html): kunci sampai token terverifikasi server
  var lockStyle = document.createElement('style');
  lockStyle.id = 'ba-auth-lock-style';
  lockStyle.textContent = 'body > *:not(#ba-server-login-gate) { display: none !important; }';
  document.head.appendChild(lockStyle);

  document.addEventListener('click', function (e) {
    var logoutLink = e.target.closest('a[href*="login-admin"]');
    if (logoutLink) {
      e.preventDefault();
      var tok = sessionStorage.getItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      if (tok) {
        fetch(GAS_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'admin_logout', token: tok })
        }).catch(function () {});
      }
      location.href = 'index.html';
    }
  });

  var existingToken = sessionStorage.getItem(TOKEN_KEY);
  if (!existingToken) {
    showLoginGate('', false);
    return;
  }

  fetch(GAS_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'verify_token', token: existingToken })
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (res && res.ok) {
      unlockDashboard();
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
      showLoginGate('Sesi admin telah berakhir. Silakan login kembali.', false);
    }
  })
  .catch(function () {
    showLoginGate('Tidak dapat memverifikasi sesi ke server.', false);
  });
})();