/**
 * db.js - Database sementara (localStorage) untuk CMS TK.
 * TAHAP FRONTEND: data hanya tersimpan di browser ini.
 * NANTI (backend): ganti ISI fungsi di bawah dengan panggilan Firebase/Supabase/REST API,
 * NAMA fungsi jangan diubah supaya admin.js, ppdb_form.html & situs publik tidak perlu diubah.
 */
(function () {
  'use strict';
  var KEY = 'kindergartenDB_v1';
  var teachers = [
    ['Guru Kelas A'], ['Guru Kelas B'], ['Guru Kelompok Bermain'], ['Guru Pendamping'],
    ['Guru Pendamping'], ["Guru Al-Qur'an & Karakter"], ['Staf Tata Usaha'], ['Penjaga Sekolah'],
    ['Guru Pendamping'], ['Guru Pendamping'], ['Guru Pendamping'], ['Guru Pendamping']
  ].map(function (r, i) {
    return { id: 'T' + (i + 1), name: '[Nama Guru ' + (i + 1) + ']', role: r[0], education: '', experience: '', phone: '', status: 'Aktif', quote: '', photoUrl: 'images/guru-' + (i + 1) + '.jpg' };
  });
  var gal = [['Kegiatan Belajar', 'Belajar Mengajar'], ['Kreasi Seni', 'Ekstrakurikuler'], ['Mengaji & Hafalan', 'Ekstrakurikuler'],
             ['Pentas Seni', 'Pentas Seni & Wisuda'], ['Outing Class', 'Ekstrakurikuler'], ['Lomba & Prestasi', 'Ekstrakurikuler']
  ].map(function (r, i) {
    return { id: 'G' + (i + 1), title: r[0], category: r[1], date: '', imageUrl: 'images/galeri-' + (i + 1) + '.jpg', description: '' };
  });
  var SECS = [
    ['hero', 'Hero / Banner Utama', 'Judul besar dan slideshow foto.', '.hero-section', false],
    ['profil', 'Sambutan Kepala Sekolah', 'Foto dan sambutan kepala sekolah.', '#profil', true],
    ['sejarah', 'Sejarah Singkat', 'Sejarah sekolah per tahun.', '#sejarah', true],
    ['info', 'Informasi Sekolah', 'Informasi umum sekolah.', '#info', true],
    ['prestasi', 'Prestasi', 'Anak berprestasi.', '#prestasi', true],
    ['visi', 'Visi & Misi', 'Visi dan misi sekolah.', '#visi', true],
    ['sasaran', 'Sasaran Kualitas & Agenda', 'Sasaran kualitas dan agenda rutin.', '#sasaran', true],
    ['guru', 'Guru & Staf', 'Profil guru dan staf.', '#guru', true],
    ['akademik', 'Akademik', 'Program akademik.', '#akademik', true],
    ['galeri', 'Galeri Kegiatan', 'Foto-foto kegiatan.', '#galeri', true],
    ['testimoni', 'Testimoni', 'Kesan orang tua.', '#testimoni', true],
    ['lokasi', 'Lokasi', 'Peta dan alamat.', '#lokasi', true]
  ].map(function (r, i) { return { id: r[0], name: r[1], description: r[2], selector: r[3], canToggle: r[4], enabled: true, order: i + 1 }; });

  function defaultPaymentSettings() {
    return {
      bankName: 'BANK SYARIAH INDONESIA (BSI)',
      accountNumber: '7297224586',
      accountHolder: 'Putri Mardika Mardayanti',
      bankName2: 'BANK RAKYAT INDONESIA (BRI)',
      accountNumber2: '006701006532536',
      accountHolder2: 'Putri Mardika Mardayanti',
      waAdmin: '6285648409001',
      programs: {
        'Kelas Adaptasi (KB)': {
          minDp: 250000,
          items: [
            { name: 'Formulir & Administrasi PPDB', amount: 50000 },
            { name: 'Dana Pengembangan Pendidikan', amount: 400000 },
            { name: 'Seragam & Perlengkapan Belajar', amount: 350000 },
            { name: 'SPP Bulan Pertama (Juli 2026)', amount: 100000 }
          ]
        },
        'Kelompok A (4-5 Tahun)': {
          minDp: 300000,
          items: [
            { name: 'Formulir & Administrasi PPDB', amount: 50000 },
            { name: 'Dana Pengembangan Pendidikan', amount: 500000 },
            { name: 'Seragam & Perlengkapan Belajar', amount: 450000 },
            { name: 'SPP Bulan Pertama (Juli 2026)', amount: 125000 }
          ]
        },
        'Kelompok B (5-6 Tahun)': {
          minDp: 300000,
          items: [
            { name: 'Formulir & Administrasi PPDB', amount: 50000 },
            { name: 'Dana Pengembangan Pendidikan', amount: 550000 },
            { name: 'Seragam & Perlengkapan Belajar', amount: 450000 },
            { name: 'SPP Bulan Pertama (Juli 2026)', amount: 125000 }
          ]
        }
      }
    };
  }

  function seed() {
    return {
      profile: {
        name: "Bustanul Athfal 'Aisyiyah Pacitan",
        tagline: 'MEMBENTUK GENERASI\nCERDAS & BERAKHLAK',
        subtagline: 'Pendidikan anak usia dini yang menumbuhkan generasi berakhlak, mandiri, cerdas, kreatif, dan ceria melalui metode belajar sambil bermain.',
        npsn: '', accreditation: 'Terakreditasi A', foundedYear: '1953',
        principalName: 'Nama Kepala Sekolah',
        principalTitle: 'Kepala Sekolah',
        principalSpeech: 'Pendidikan anak usia dini merupakan fondasi penting dalam perjalanan hidup anak. Di Bustanul Athfal, kami berkomitmen menciptakan lingkungan belajar yang aman, menyenangkan, dan penuh kasih sayang. Kami percaya bahwa setiap anak memiliki potensi unik yang patut dikembangkan. Melalui metode saintifik serta Learning Through Play, kami menanamkan nilai-nilai keagamaan, kemandirian anak sejak dini agar mereka siap melangkah ke masa depan dengan percaya diri.',
        principalPhoto: 'images/kepala-sekolah.jpg',
        vision: 'Mewujudkan generasi yang berakhlak mulia, sehat, mandiri, cerdas dan kreatif.',
        missions: ['Membiasakan perilaku islami dalam kehidupan sehari-hari', 'Membiasakan hidup sehat', 'Mengembangkan kemandirian anak melalui kegiatan life skill', 'Melatih dan mengembangkan kecerdasan anak dalam berpikir kritis', 'Menerapkan pembelajaran berbasis IT', 'Menyelenggarakan pembelajaran kreatif dan menyenangkan'],
        history: "Bustanul Athfal 'Aisyiyah Pacitan berdiri pada 13 Maret 1953 di bawah naungan Pimpinan Daerah 'Aisyiyah Kabupaten Pacitan.",
        phone: '085648409001', whatsapp: '085648409001', email: '',
        address: 'Gedung 1: Jl. H. Samanhudi No.05 | Gedung 2: Jl. K.H. Dimyati No.19, Pacitan',
        operatingHours: 'Senin - Sabtu, 07.00 - 12.30 WIB',
        mapsEmbedUrl: 'https://maps.google.com/maps?q=TK+Bustanul+Athfal+Aisyiyah+Pacitan&hl=id&z=16&output=embed',
        socials: {
          instagram: 'https://instagram.com/bustanul_athfal_aisyiyah',
          facebook: 'https://www.facebook.com/profile.php?id=100068854965582',
          youtube: 'https://www.youtube.com/@baaisyiyahpacitan644'
        }
      },
      paymentSettings: defaultPaymentSettings(),
      teachers: teachers, gallery: gal, articles: [], ppdb: [], inbox: [], sections: SECS
    };
  }
  var cache = null;
  var lastRawSnapshot = null;
  function load() {
        var currentRawCheck = null;
    try { currentRawCheck = localStorage.getItem(KEY); } catch (err) {}
    if (cache && currentRawCheck === lastRawSnapshot) return cache;
    cache = null;
    lastRawSnapshot = currentRawCheck;
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    var s = seed();
    if (!d) d = s;
    Object.keys(s).forEach(function (k) { if (d[k] === undefined) d[k] = s[k]; });
    d.profile = Object.assign({}, s.profile, d.profile);

    var defPay = defaultPaymentSettings();
    d.paymentSettings = Object.assign({}, defPay, d.paymentSettings || {});
    if (!String(d.paymentSettings.bankName || '').trim()) d.paymentSettings.bankName = defPay.bankName;
    if (!String(d.paymentSettings.accountNumber || '').trim() || d.paymentSettings.accountNumber === '7234567890') {
      d.paymentSettings.bankName = defPay.bankName;
      d.paymentSettings.accountNumber = defPay.accountNumber;
    }
    if (!String(d.paymentSettings.accountHolder || '').trim() || d.paymentSettings.accountHolder === "Bustanul Athfal 'Aisyiyah Pacitan") {
      d.paymentSettings.accountHolder = defPay.accountHolder;
    }
    if (!String(d.paymentSettings.bankName2 || '').trim()) d.paymentSettings.bankName2 = defPay.bankName2;
    if (!String(d.paymentSettings.accountNumber2 || '').trim()) d.paymentSettings.accountNumber2 = defPay.accountNumber2;
    if (!String(d.paymentSettings.accountHolder2 || '').trim()) d.paymentSettings.accountHolder2 = defPay.accountHolder2;
    if (!String(d.paymentSettings.waAdmin || '').trim()) d.paymentSettings.waAdmin = defPay.waAdmin;
    d.paymentSettings.programs = Object.assign({}, defPay.programs, (d.paymentSettings && d.paymentSettings.programs) || {});

    if (d.teachers.length < s.teachers.length && d.teachers.every(function (t) { return /^\[Nama Guru \d+\]$/.test(t.name); })) {
      d.teachers = d.teachers.concat(s.teachers.filter(function (t) { return !find(d.teachers, t.id); }));
    }
    d.sections = s.sections.map(function (def) {
      var f = (d.sections || []).filter(function (x) { return x.id === def.id; })[0];
      return f ? Object.assign({}, def, { enabled: def.canToggle ? f.enabled !== false : true, order: f.order }) : def;
    });
    return (cache = d);
  }
  var syncChannel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      syncChannel = new BroadcastChannel('kindergarten_db_sync');
    }
  } catch (e) {}

  function notifyDbUpdated(broadcastExternal) {
    try { window.dispatchEvent(new Event('kindergarten_db_updated')); } catch (e) {}
    if (broadcastExternal && syncChannel) {
      try { syncChannel.postMessage({ key: KEY, ts: Date.now() }); } catch (e) {}
    }
  }

  function save() {
    var serialized = '';
    try {
      serialized = JSON.stringify(cache);
      localStorage.setItem(KEY, serialized);
      lastRawSnapshot = serialized;
    } catch (e) {
      alert('Penyimpanan penuh. Gunakan foto yang lebih kecil (maks ±500KB).');
      return false;
    }
    notifyDbUpdated(true);
    return true;
  }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0] || null; }
  function upsert(list, obj, p) {
    var o = Object.assign({}, obj);
    if (!o.id) { o.id = uid(p); list.unshift(o); }
    else { var i = list.findIndex(function (x) { return x.id === o.id; }); if (i < 0) list.unshift(o); else list[i] = Object.assign({}, list[i], o); }
    save(); return o;
  }
  function remove(list, id) { var i = list.findIndex(function (x) { return x.id === id; }); if (i >= 0) list.splice(i, 1); save(); }

  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === KEY) {
      cache = null;
      lastRawSnapshot = null;
      notifyDbUpdated(false);
    }
  });

  if (syncChannel) {
    syncChannel.onmessage = function (e) {
      if (e && e.data && e.data.key === KEY) {
        cache = null;
        lastRawSnapshot = null;
        notifyDbUpdated(false);
      }
    };
  }

  window.KindergartenDB = {
    init: function () { load(); if (!localStorage.getItem(KEY)) save(); },
    reload: function () { cache = null; lastRawSnapshot = null; return load(); },
    getProfile: function () { return load().profile; },
    updateProfile: function (p) { var d = load(); d.profile = Object.assign({}, d.profile, p); save(); },
    getPaymentSettings: function () { return load().paymentSettings; },
    updatePaymentSettings: function (ps) {
      var d = load();
      d.paymentSettings = Object.assign({}, d.paymentSettings, ps);
      save();
    },
    getStats: function () {
      var d = load();
      return {
        totalStudents: d.ppdb.length,
        pendingStudents: d.ppdb.filter(function (x) {
          return x.status === 'Menunggu Verifikasi' || x.status === 'Menunggu Verifikasi Pelunasan';
        }).length,
        totalGallery: d.gallery.length, totalArticles: d.articles.length, totalTeachers: d.teachers.length
      };
    },
    getTeachers: function () { return load().teachers; },
    getTeacherById: function (id) { return find(load().teachers, id); },
    saveTeacher: function (t) { return upsert(load().teachers, t, 'T'); },
    deleteTeacher: function (id) { remove(load().teachers, id); },
    getArticles: function () { return load().articles; },
    getArticleById: function (id) { return find(load().articles, id); },
    saveArticle: function (a) { return upsert(load().articles, a, 'A'); },
    deleteArticle: function (id) { remove(load().articles, id); },
    getGallery: function () { return load().gallery; },
    getGalleryById: function (id) { return find(load().gallery, id); },
    saveGallery: function (g) { return upsert(load().gallery, g, 'G'); },
    deleteGallery: function (id) { remove(load().gallery, id); },
    getPPDB: function () { return load().ppdb; },
    getPPDBById: function (id) { return find(load().ppdb, id); },
    addPPDB: function (r) {
      var d = load(), n = d.ppdb.length + 1;
      var o = Object.assign({ id: 'PPDB-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4) + Math.floor(10 + Math.random() * 89), status: 'Menunggu Verifikasi', registerDate: new Date().toISOString().slice(0, 10), notes: '' }, r);
      d.ppdb.unshift(o);
      if (!save()) {
        d.ppdb.shift();
        return null;
      }
      return o;
    },
    mergeRawState: function (rawStr) {
      try {
        var incoming = JSON.parse(rawStr);
        if (!incoming || typeof incoming !== 'object' || !Array.isArray(incoming.ppdb)) return false;
        localStorage.setItem(KEY, rawStr);
        cache = null;
        lastRawSnapshot = null;
        load();
        try { window.dispatchEvent(new Event('kindergarten_db_updated')); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },
    updatePPDB: function (id, patch) {
      var r = find(load().ppdb, id);
      if (r) { Object.assign(r, patch); save(); }
      return r;
    },
    updatePPDBStatus: function (id, status, notes) { var r = find(load().ppdb, id); if (r) { r.status = status; r.notes = notes; save(); } },
    deletePPDB: function (id) { remove(load().ppdb, id); },
    exportPPDBToCSV: function () {
      var l = load().ppdb; if (!l.length) return '';
      var cols = ['id', 'registerDate', 'childName', 'nickname', 'gender', 'birthPlace', 'birthDate', 'childNik', 'programClass', 'parentName', 'parentJob', 'parentPhone', 'address', 'paymentScheme', 'dpAmount', 'dpSender', 'pelunasanAmount', 'pelunasanSender', 'formCompleted', 'status', 'notes'];
      var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      return [cols.join(',')].concat(l.map(function (r) { return cols.map(function (c) { return q(r[c]); }).join(','); })).join('\n');
    },

    getSections: function () { return load().sections.slice().sort(function (a, b) { return a.order - b.order; }); },
    toggleSection: function (id, enabled) { var s = find(load().sections, id); if (s && s.canToggle) { s.enabled = !!enabled; save(); } },
    reorderSection: function (id, dir) {
      var l = this.getSections(), i = l.findIndex(function (s) { return s.id === id; }), j = dir === 'up' ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= l.length) return;
      var t = l[i].order; l[i].order = l[j].order; l[j].order = t; save();
    },
    exportJSON: function () { return JSON.stringify(load(), null, 2); },
    importJSON: function (str) {
      try { var d = JSON.parse(str); if (!d || typeof d !== 'object' || !d.profile) throw new Error('Format berkas tidak dikenali.'); cache = null; localStorage.setItem(KEY, JSON.stringify(d)); load(); save(); return { success: true }; }
      catch (e) { return { success: false, error: e.message }; }
    },
    resetToDefaults: function () { cache = seed(); save(); cache = null; }
  };
})();
// migrate_1957_to_1953
(function () {
  try {
    var k = 'kindergartenDB_v1';
    var raw = localStorage.getItem(k);
    if (raw && (raw.indexOf('1973') !== -1 || raw.indexOf('1957') !== -1)) {
      localStorage.setItem(k, raw.replace(/1973|1957/g, '1953'));
      if (window.KindergartenDB && KindergartenDB.reload) KindergartenDB.reload();
    }
  } catch (e) {}
})();


// ============================================================================
// INFO FROM FRONT END 3 - KONEKSI BACKEND GOOGLE APPS SCRIPT & AUTO-FALLBACK LOKAL
// ----------------------------------------------------------------------------
// 1. Seluruh data utama tetap disimpan di localStorage ('kindergartenDB_v1')
//    sebagai cache cepat & fallback otomatis.
// 2. Jika GAS_URL aktif, setiap perubahan otomatis disinkronkan ke Kode.gs.
// 3. Jika project/deployment Apps Script dihapus (HTTP 404 / balasan HTML /
//    GAS_URL dikosongkan), sistem otomatis beralih ke MODE LOKAL (localStorage)
//    tanpa error dan tanpa mengunci dashboard admin maupun form PPDB.
// ============================================================================
// === GAS_CLOUD_START ===
(function () {
  if (window.__BA_GAS_SYNC__) return;
  window.__BA_GAS_SYNC__ = true;

  // INFO FROM FRONT END 3: URL Web App Deployment Google Apps Script (1 link untuk semua file .gs)
  // Kosongkan string ini ('') jika ingin memaksa mode localStorage murni tanpa server.
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbxPGwUNX0DYEB6pENGRlfnozt4x0N7SmAday9Uslam_MvEz5ZXxWhRnYc4qQrV94iWe/exec';
  var DB_KEY = 'kindergartenDB_v1';
  var TOKEN_KEY = 'ba_admin_session_token';
  var PUBLIC_KEYS = ['profile', 'articles', 'gallery', 'teachers', 'paymentSettings'];
  var isApplyingRemote = false;
  var lastSnapshot = '';

  window.__BA_LOCAL_FALLBACK__ = !GAS_URL || GAS_URL.indexOf('http') !== 0;

  function setLocalFallbackMode(active) {
    window.__BA_LOCAL_FALLBACK__ = !!active;
    if (active) {
      window.__BA_SERVER_ENABLED__ = true; // Jangan kunci form jika server GAS terhapus; biarkan jalan lokal
      try {
        window.dispatchEvent(new CustomEvent('ba_server_status', {
          detail: { enabled: true, localFallback: true }
        }));
      } catch (e) {}
    }
  }

  function isAdminPage() {
    return location.pathname.toLowerCase().indexOf('admin') !== -1;
  }

  function getAdminToken() {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(DB_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function ensureSeededLocal() {
    var cur = readLocal();
    if (!cur || !cur.profile || !cur.profile.name) {
      localStorage.removeItem(DB_KEY);
      if (window.KindergartenDB && KindergartenDB.reload) KindergartenDB.reload();
      cur = readLocal();
    }
    return cur || { ppdb: [] };
  }

  function writeLocalSilent(obj) {
    isApplyingRemote = true;
    try {
      var str = JSON.stringify(obj);
      localStorage.setItem(DB_KEY, str);
      lastSnapshot = str;
      if (window.KindergartenDB && KindergartenDB.reload) KindergartenDB.reload();
      window.dispatchEvent(new Event('kindergarten_db_updated'));
    } finally {
      isApplyingRemote = false;
    }
  }

  // INFO FROM FRONT END 3: Helper HTTP POST ke doPost(e) di Kode.gs
  // Menggunakan text/plain agar tidak memicu CORS preflight OPTIONS di Apps Script.
  // Otomatis fallback ke localStorage jika server GAS dihapus (404 / HTML / network error).
  function postGas(payload) {
    if (!GAS_URL || GAS_URL.indexOf('http') !== 0) {
      setLocalFallbackMode(true);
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
      } catch (parseErr) {
        // Google mengembalikan halaman HTML error (misal deployment GAS sudah dihapus)
        throw new Error('INVALID_JSON_FROM_GAS');
      }
      setLocalFallbackMode(false);
      return data;
    }).catch(function () {
      setLocalFallbackMode(true);
      return { ok: true, localFallback: true };
    });
  }

  function mergePpdbLists(localList, remoteList) {
    var map = {};
    (Array.isArray(localList) ? localList : []).forEach(function (x) { if (x && x.id) map[x.id] = x; });
    (Array.isArray(remoteList) ? remoteList : []).forEach(function (x) { if (x && x.id) map[x.id] = x; });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return String(b.registerDate || '').localeCompare(String(a.registerDate || '')) ||
             String(b.id || '').localeCompare(String(a.id || ''));
    });
  }

  // INFO FROM FRONT END 3: Sinkronisasi tarik data dari Apps Script (Kode.gs)
  // - Halaman Admin : POST { action: 'admin_pull', token } -> admin_cust_biaya.gs (handleAdminPull)
  // - Halaman Publik: GET GAS_URL?t=... -> Kode.gs (doGet) untuk ambil profil, berita, galeri, guru, & biaya
  function pullCloud() {
    var local = ensureSeededLocal();
    if (!GAS_URL || GAS_URL.indexOf('http') !== 0) {
      setLocalFallbackMode(true);
      return Promise.resolve();
    }

    if (isAdminPage()) {
      var token = getAdminToken();
      if (!token) return Promise.resolve();
      return postGas({ action: 'admin_pull', token: token }).then(function (res) {
        if (!res || res.localFallback || !res.ok) return;
        if (typeof res.serverEnabled === 'boolean') {
          window.__BA_SERVER_ENABLED__ = res.serverEnabled;
          try {
            window.dispatchEvent(new CustomEvent('ba_server_status', {
              detail: { enabled: res.serverEnabled, localFallback: false }
            }));
          } catch (e) {}
        }
        var remote = res.data || {};
        var merged = Object.assign({}, local);
        PUBLIC_KEYS.forEach(function (k) {
          if (remote[k] !== undefined && remote[k] !== null) merged[k] = remote[k];
        });
        merged.ppdb = mergePpdbLists(local.ppdb, remote.ppdb);

        if (JSON.stringify(merged) !== JSON.stringify(local)) {
          writeLocalSilent(merged);
        }
        if (!remote.profile || !remote.profile.name) {
          postGas({ action: 'admin_push', token: token, data: merged }).catch(function () {});
        }
      }).catch(function () {});
    } else {
      return fetch(GAS_URL + '?t=' + Date.now(), { cache: 'no-store', redirect: 'follow' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP_' + r.status);
          return r.text();
        })
        .then(function (txt) {
          var res;
          try { res = JSON.parse(txt); } catch (e) { throw new Error('INVALID_JSON_FROM_GAS'); }
          setLocalFallbackMode(false);
          if (!res) return;
          var srvOn = (typeof res.serverEnabled === 'boolean') ? res.serverEnabled : !res.offline;
          window.__BA_SERVER_ENABLED__ = srvOn;
          try {
            window.dispatchEvent(new CustomEvent('ba_server_status', {
              detail: { enabled: srvOn, localFallback: false }
            }));
          } catch (e) {}
          if (!res.ok || !res.data) return;
          var merged = Object.assign({}, local);
          var changed = false;
          PUBLIC_KEYS.forEach(function (k) {
            if (res.data[k] !== undefined && res.data[k] !== null && JSON.stringify(res.data[k]) !== JSON.stringify(merged[k])) {
              merged[k] = res.data[k];
              changed = true;
            }
          });
          if (changed) writeLocalSilent(merged);
        }).catch(function () {
          setLocalFallbackMode(true);
        });
    }
  }

  // INFO FROM FRONT END 3: Sinkronisasi dorong perubahan lokal ke Apps Script (Kode.gs)
  // - Admin: POST { action: 'admin_push', token, data } -> admin_cust_biaya.gs (handleAdminPush)
  //   (Dilewati jika __BA_SKIP_ADMIN_PUSH__ aktif karena sudah ditangani endpoint modular)
  // - Publik/PPDB: POST { action: 'submit_ppdb' / 'update_own_ppdb' } -> ppdb_form.gs
  function pushLocalChanges() {
    if (isApplyingRemote || window.__BA_LOCAL_FALLBACK__) return;
    var cur = readLocal();
    if (!cur) return;
    var curStr = JSON.stringify(cur);
    if (curStr === lastSnapshot) return;

    var prev = {};
    try { prev = JSON.parse(lastSnapshot || '{}'); } catch (e) {}
    lastSnapshot = curStr;

    if (isAdminPage()) {
      if (window.__BA_SKIP_ADMIN_PUSH__) {
        window.__BA_SKIP_ADMIN_PUSH__ = false;
        return;
      }
      var token = getAdminToken();
      if (token) {
        postGas({ action: 'admin_push', token: token, data: cur }).catch(function () {});
      }
      return;
    }

    if (window.__BA_DIRECT_PPDB_SYNC__) return;

    var prevIds = new Set((prev.ppdb || []).map(function (x) { return x.id; }));
    (cur.ppdb || []).forEach(function (item) {
      if (!item || !item.id) return;
      if (!prevIds.has(item.id)) {
        postGas({ action: 'submit_ppdb', record: item }).catch(function () {});
      } else {
        var oldItem = (prev.ppdb || []).find(function (x) { return x.id === item.id; });
        if (oldItem && JSON.stringify(oldItem) !== JSON.stringify(item)) {
          postGas({
            action: 'update_own_ppdb',
            id: item.id,
            phone: item.parentPhone,
            patch: item
          }).catch(function () {});
        }
      }
    });
  }

  // INFO FROM FRONT END 3: Pencarian status pendaftaran PPDB wali murid
  // Endpoint: POST { action: 'check_ppdb', query } -> ppdb_form.gs (handleCheckPpdb)
  // Fallback lokal: cari langsung dari localStorage jika GAS terhapus.
  window.checkPPDBFromCloud = function (query) {
    var q = String(query || '').trim().toLowerCase();
    var localMatches = (ensureSeededLocal().ppdb || []).filter(function (x) {
      return x && (
        String(x.id || '').toLowerCase() === q ||
        String(x.parentPhone || '').replace(/\D/g, '').indexOf(q.replace(/\D/g, '')) !== -1 && q.replace(/\D/g, '').length >= 6
      );
    });
    if (window.__BA_LOCAL_FALLBACK__) {
      return Promise.resolve(localMatches);
    }
    return postGas({ action: 'check_ppdb', query: query }).then(function (res) {
      if (res && res.localFallback) return localMatches;
      if (res && res.ok && Array.isArray(res.matches) && res.matches.length > 0) {
        var local = ensureSeededLocal();
        local.ppdb = mergePpdbLists(local.ppdb, res.matches);
        writeLocalSilent(local);
        return res.matches;
      }
      return localMatches;
    }).catch(function () { return localMatches; });
  };

  window.addEventListener('kindergarten_db_updated', pushLocalChanges);
  window.addEventListener('ba_admin_authenticated', pullCloud);

  ensureSeededLocal();
  lastSnapshot = localStorage.getItem(DB_KEY) || '';
  pullCloud();

  window.BA_GAS_URL = GAS_URL;

  // INFO FROM FRONT END 3: Simpan rekening & rincian tarif PPDB (ringan, tanpa admin_push penuh)
  // Endpoint: POST { action: 'update_payment_settings', token, paymentSettings } -> admin_cust_biaya.gs
  window.savePaymentSettingsToCloud = function (paymentSettings) {
    if (window.__BA_LOCAL_FALLBACK__) return Promise.resolve({ ok: true, localFallback: true });
    var token = getAdminToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Sesi admin tidak ditemukan.' });
    return postGas({
      action: 'update_payment_settings',
      token: token,
      paymentSettings: paymentSettings
    });
  };

  // INFO FROM FRONT END 3: Saklar ON/OFF layanan PPDB online di server
  // Endpoint: POST { action: 'toggle_server_status', token, enabled } -> login_admin.gs
  window.toggleServerStatusOnCloud = function (enabled) {
    if (window.__BA_LOCAL_FALLBACK__) return Promise.resolve({ ok: true, localFallback: true, serverEnabled: true });
    var token = getAdminToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Sesi admin tidak ditemukan.' });
    return postGas({
      action: 'toggle_server_status',
      token: token,
      enabled: !!enabled
    });
  };

  // INFO FROM FRONT END 3: Tambah / Edit Berita & Papan Pengumuman
  // Endpoint: POST { action: 'save_article', token, article } -> admin_pengumuman.gs (handleSaveArticleGas)
  window.saveArticleToCloud = function (article) {
    if (window.__BA_LOCAL_FALLBACK__) return Promise.resolve({ ok: true, localFallback: true });
    var token = getAdminToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Sesi admin tidak ditemukan.' });
    return postGas({
      action: 'save_article',
      token: token,
      article: article
    });
  };

  // INFO FROM FRONT END 3: Hapus Berita & Papan Pengumuman
  // Endpoint: POST { action: 'delete_article', token, id } -> admin_pengumuman.gs (handleDeleteArticleGas)
  window.deleteArticleFromCloud = function (id) {
    if (window.__BA_LOCAL_FALLBACK__) return Promise.resolve({ ok: true, localFallback: true });
    var token = getAdminToken();
    if (!token) return Promise.resolve({ ok: false, error: 'Sesi admin tidak ditemukan.' });
    return postGas({
      action: 'delete_article',
      token: token,
      id: id
    });
  };

  setInterval(function () {
    if (!document.hidden && !window.__BA_LOCAL_FALLBACK__) pullCloud();
  }, 6000);
})();
// === GAS_CLOUD_END ===