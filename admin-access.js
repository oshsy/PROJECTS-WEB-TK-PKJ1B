/**
 * ============================================================================
 * INFO FROM FRONT END 3 - GERBANG AUTENTIKASI & SESI ADMIN
 * ----------------------------------------------------------------------------
 * 1. Menghubungkan halaman admin.html & index.html (#login-admin) ke backend
 *    Google Apps Script (Kode.gs -> login_admin.gs) melalui 3 action:
 *    - 'admin_login'  : Verifikasi password server & terbitkan token sesi.
 *    - 'verify_token' : Validasi token sesi dari sessionStorage saat reload.
 *    - 'admin_logout' : Hapus token sesi di server saat admin keluar.
 * 2. AUTO-FALLBACK MODE LOKAL:
 *    Jika deployment Apps Script dihapus (HTTP 404 / balasan HTML) atau GAS_URL
 *    dikosongkan, sistem otomatis mengaktifkan Mode Lokal (localStorage) dan
 *    mengizinkan login menggunakan password fallback lokal ('admin123') agar
 *    dashboard admin tetap dapat diakses tanpa terkunci.
 * ============================================================================
 */
(function () {
  // INFO FROM FRONT END 3: URL Web App Deployment Google Apps Script
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbxPGwUNX0DYEB6pENGRlfnozt4x0N7SmAday9Uslam_MvEz5ZXxWhRnYc4qQrV94iWe/exec';
  var TOKEN_KEY = 'ba_admin_session_token';
  var LOCAL_PASS_KEY = 'ba_local_admin_pass';
  var isAdminPage = location.pathname.toLowerCase().indexOf('admin') !== -1;

  function setLocalFallback(flag) {
    window.__BA_LOCAL_FALLBACK__ = !!flag;
    if (flag) {
      window.__BA_SERVER_ENABLED__ = true;
      try {
        window.dispatchEvent(new CustomEvent('ba_server_status', {
          detail: { enabled: true, localFallback: true }
        }));
      } catch (e) {}
    }
  }

  function postAuthGas(payload) {
    if (!GAS_URL || GAS_URL.indexOf('http') !== 0) {
      setLocalFallback(true);
      return Promise.resolve({ ok: true, localFallback: true });
    }
    return fetch(GAS_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP_' + r.status);
      return r.text();
    }).then(function (txt) {
      var data;
      try {
        data = JSON.parse(txt);
      } catch (e) {
        // Google mengembalikan HTML error jika script/deployment sudah dihapus
        throw new Error('GAS_DELETED_OR_INVALID_JSON');
      }
      setLocalFallback(false);
      return data;
    }).catch(function () {
      setLocalFallback(true);
      return { ok: true, localFallback: true };
    });
  }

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
        btn.textContent = 'Memverifikasi...';

        // INFO FROM FRONT END 3: Kirim action 'admin_login' ke Kode.gs -> login_admin.gs
        postAuthGas({ action: 'admin_login', password: pwd })
          .then(function (res) {
            // Auto-Fallback jika server Apps Script terhapus / tidak aktif
            if (res && res.localFallback) {
              var expectedLocalPwd = localStorage.getItem(LOCAL_PASS_KEY) || 'admin123';
              if (pwd === expectedLocalPwd) {
                sessionStorage.setItem(TOKEN_KEY, 'LOCAL_FALLBACK_SESSION');
                if (redirectToAdmin && !isAdminPage) {
                  location.href = 'admin.html';
                } else {
                  unlockDashboard();
                }
              } else {
                showLoginGate('Server Apps Script tidak aktif/terhapus (Mode Lokal). Gunakan password lokal: <strong>' + expectedLocalPwd + '</strong>', redirectToAdmin);
              }
              return;
            }

            if (res && res.ok && res.token) {
              sessionStorage.setItem(TOKEN_KEY, res.token);
              if (redirectToAdmin && !isAdminPage) {
                location.href = 'admin.html';
              } else {
                unlockDashboard();
              }
            } else {
              showLoginGate((res && res.error) ? res.error : 'Password admin tidak sesuai.', redirectToAdmin);
            }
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

  // KHUSUS HALAMAN ADMIN (admin.html): kunci tampilan sampai sesi terverifikasi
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
      if (tok && tok !== 'LOCAL_FALLBACK_SESSION') {
        // INFO FROM FRONT END 3: Cabut token sesi di server (Kode.gs -> login_admin.gs)
        postAuthGas({ action: 'admin_logout', token: tok });
      }
      location.href = 'index.html';
    }
  });

  var existingToken = sessionStorage.getItem(TOKEN_KEY);
  if (!existingToken) {
    showLoginGate('', false);
    return;
  }

  if (existingToken === 'LOCAL_FALLBACK_SESSION') {
    setLocalFallback(true);
    unlockDashboard();
    return;
  }

  // INFO FROM FRONT END 3: Verifikasi token sesi yang tersimpan ke Kode.gs -> login_admin.gs
  postAuthGas({ action: 'verify_token', token: existingToken })
    .then(function (res) {
      if (res && res.localFallback) {
        sessionStorage.setItem(TOKEN_KEY, 'LOCAL_FALLBACK_SESSION');
        unlockDashboard();
      } else if (res && res.ok) {
        unlockDashboard();
      } else {
        sessionStorage.removeItem(TOKEN_KEY);
        showLoginGate('Sesi admin telah berakhir. Silakan login kembali.', false);
      }
    });
})();