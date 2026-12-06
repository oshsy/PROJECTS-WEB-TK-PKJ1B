/**
 * db.js - State & Storage Utama Website BA 'Aisyiyah Pacitan (localStorage + Hook API MySQL)
 * Front End membaca/menulis lewat KindergartenDB.
 * Tim Back End cukup sambungkan endpoint MySQL di blok BACKEND_MYSQL_BRIDGE_START bagian bawah.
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
    
    /* FIX BUG CVS 
      ______    ______   __     __ 
 /      \  /      \ |  \   |  \
|  $$$$$$\|  $$$$$$\| $$   | $$
| $$   \$$| $$___\$$| $$   | $$
| $$       \$$    \  \$$\ /  $$
| $$   __  _\$$$$$$\  \$$\  $$ 
| $$__/  \|  \__| $$   \$$ $$  
 \$$    $$ \$$    $$    \$$$   
  \$$$$$$   \$$$$$$      \$                                   
    */
    
    exportPPDBToCSV: function () {
      var l = load().ppdb;
      if (!l.length) return '';

      var headers = [
        'No. Registrasi', 'Tanggal Daftar', 'Nama Lengkap Anak', 'Nama Panggilan',
        'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'NIK Anak',
        'Program / Jenjang', 'Nama Orang Tua', 'Pekerjaan Orang Tua', 'No. WhatsApp',
        'Alamat Domisili', 'Skema Bayar', 'Nominal DP/Awal', 'Pengirim DP/Awal',
        'Nominal Pelunasan', 'Pengirim Pelunasan', 'Status Biodata', 'Status Verifikasi', 'Catatan Panitia'
      ];

      var cols = [
        'id', 'registerDate', 'childName', 'nickname',
        'gender', 'birthPlace', 'birthDate', 'childNik',
        'programClass', 'parentName', 'parentJob', 'parentPhone',
        'address', 'paymentScheme', 'dpAmount', 'dpSender',
        'pelunasanAmount', 'pelunasanSender', 'formCompleted', 'status', 'notes'
      ];

      var textCols = { childNik: true, parentPhone: true };

      var formatVal = function (v, col) {
        if (col === 'formCompleted') return v ? 'Lengkap' : 'Belum Lengkap';
        if (col === 'paymentScheme') {
          var s = String(v || '').toLowerCase();
          if (s === 'dp') return 'Uang Muka (DP)';
          if (s === 'lunas') return 'Lunas';
        }
        return v == null ? '' : String(v);
      };

      var q = function (v, col) {
        var val = formatVal(v, col).replace(/\r?\n/g, ' ').replace(/"/g, '""').trim();
        if (textCols[col] && val) return '="' + val + '"';
        return '"' + val + '"';
      };

      var headerRow = headers.map(function (h) { return '"' + h + '"'; }).join(';');
      var dataRows = l.map(function (r) {
        return cols.map(function (c) { return q(r[c], c); }).join(';');
      });

      return '\uFEFF' + [headerRow].concat(dataRows).join('\r\n');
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

exportPPDBToXLSX: function () {
      var l = load().ppdb;
      if (!l.length) return null;

      var headers = [
        'No. Registrasi', 'Tanggal Daftar', 'Nama Lengkap Anak', 'Nama Panggilan',
        'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'NIK Anak',
        'Program / Jenjang', 'Nama Orang Tua', 'Pekerjaan Orang Tua', 'No. WhatsApp',
        'Alamat Domisili', 'Skema Bayar', 'Nominal DP/Awal', 'Pengirim DP/Awal',
        'Nominal Pelunasan', 'Pengirim Pelunasan', 'Status Biodata', 'Status Verifikasi', 'Catatan Panitia'
      ];

      var cols = [
        'id', 'registerDate', 'childName', 'nickname',
        'gender', 'birthPlace', 'birthDate', 'childNik',
        'programClass', 'parentName', 'parentJob', 'parentPhone',
        'address', 'paymentScheme', 'dpAmount', 'dpSender',
        'pelunasanAmount', 'pelunasanSender', 'formCompleted', 'status', 'notes'
      ];

      var formatVal = function (v, col) {
        if (col === 'formCompleted') return v ? 'Lengkap' : 'Belum Lengkap';
        if (col === 'paymentScheme') {
          var s = String(v || '').toLowerCase();
          if (s === 'dp') return 'Uang Muka (DP)';
          if (s === 'lunas') return 'Lunas';
        }
        return v == null ? '' : String(v);
      };

      var rows = l.map(function (r) {
        return cols.map(function (c) {
          return formatVal(r[c], c).replace(/\r?\n/g, ' ').trim();
        });
      });

      // Hitung lebar otomatis tiap kolom agar tidak ada ####### atau teks terpotong
      var colWidths = headers.map(function (h, idx) {
        var maxLen = h.length;
        rows.forEach(function (row) {
          var len = (row[idx] || '').length;
          if (len > maxLen) maxLen = len;
        });
        return Math.min(44, Math.max(13, maxLen + 4));
      });

      function escXml(str) {
        return String(str || '')
          .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');
      }

      function colLetter(n) {
        var s = '';
        while (n >= 0) {
          s = String.fromCharCode((n % 26) + 65) + s;
          n = Math.floor(n / 26) - 1;
        }
        return s;
      }

      function cellXml(rIdx, cIdx, val, styleIdx) {
        var ref = colLetter(cIdx) + rIdx;
        return '<c r="' + ref + '" s="' + styleIdx + '" t="inlineStr"><is><t xml:space="preserve">' + escXml(val) + '</t></is></c>';
      }

      var colsXml = '<cols>' + colWidths.map(function (w, i) {
        return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
      }).join('') + '</cols>';

      var todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      var sheetRows = [];
      sheetRows.push('<row r="1" ht="24" customHeight="1">' + cellXml(1, 0, "DATA PENDAFTAR PPDB ONLINE — BUSTANUL ATHFAL 'AISYIYAH PACITAN", 1) + '</row>');
      sheetRows.push('<row r="2" ht="18" customHeight="1">' + cellXml(2, 0, 'Tanggal Ekspor: ' + todayStr + ' • Total Pendaftar: ' + rows.length + ' Anak', 2) + '</row>');
      sheetRows.push('<row r="4" ht="28" customHeight="1">' + headers.map(function (h, cIdx) { return cellXml(4, cIdx, h, 3); }).join('') + '</row>');

      rows.forEach(function (row, rOffset) {
        var rNum = rOffset + 5;
        var maxCellLen = row.reduce(function (m, v) { return Math.max(m, v.length); }, 0);
        var rowHt = maxCellLen > 42 ? 32 : 22;
        sheetRows.push('<row r="' + rNum + '" ht="' + rowHt + '" customHeight="1">' + row.map(function (val, cIdx) {
          return cellXml(rNum, cIdx, val, 4);
        }).join('') + '</row>');
      });

      var sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        colsXml +
        '<sheetData>' + sheetRows.join('') + '</sheetData>' +
        '</worksheet>';

      var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="3">' +
          '<font><sz val="11"/><color rgb="FF1E293B"/><name val="Calibri"/></font>' +
          '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
          '<font><b/><sz val="14"/><color rgb="FF0F766E"/><name val="Calibri"/></font>' +
        '</fonts>' +
        '<fills count="3">' +
          '<fill><patternFill patternType="none"/></fill>' +
          '<fill><patternFill patternType="gray125"/></fill>' +
          '<fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/><bgColor indexed="64"/></patternFill></fill>' +
        '</fills>' +
        '<borders count="2">' +
          '<border><left/><right/><top/><bottom/><diagonal/></border>' +
          '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' +
        '</borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="5">' +
          '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
          '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
          '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
          '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
          '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
        '</cellXfs>' +
        '</styleSheet>';

      var files = [
        {
          name: '[Content_Types].xml',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
            '<Default Extension="xml" ContentType="application/xml"/>' +
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
            '</Types>'
        },
        {
          name: '_rels/.rels',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
            '</Relationships>'
        },
        {
          name: 'xl/_rels/workbook.xml.rels',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
            '</Relationships>'
        },
        {
          name: 'xl/workbook.xml',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
            '<sheets><sheet name="Data PPDB" sheetId="1" r:id="rId1"/></sheets>' +
            '</workbook>'
        },
        { name: 'xl/styles.xml', data: stylesXml },
        { name: 'xl/worksheets/sheet1.xml', data: sheetXml }
      ];

      // Builder ZIP murni tanpa library eksternal
      var crcTable = (function () {
        var t = new Uint32Array(256);
        for (var i = 0; i < 256; i++) {
          var c = i;
          for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
          t[i] = c >>> 0;
        }
        return t;
      })();

      function crc32(bytes) {
        var c = 0xFFFFFFFF;
        for (var i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
        return (c ^ 0xFFFFFFFF) >>> 0;
      }

      var enc = new TextEncoder();
      var localChunks = [];
      var centralChunks = [];
      var offset = 0;

      files.forEach(function (f) {
        var nameBytes = enc.encode(f.name);
        var dataBytes = enc.encode(f.data);
        var crc = crc32(dataBytes);

        var lfh = new Uint8Array(30 + nameBytes.length);
        var lv = new DataView(lfh.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lfh.set(nameBytes, 30);

        localChunks.push(lfh, dataBytes);

        var cdh = new Uint8Array(46 + nameBytes.length);
        var cv = new DataView(cdh.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        cdh.set(nameBytes, 46);

        centralChunks.push(cdh);
        offset += lfh.length + dataBytes.length;
      });

      var cdSize = centralChunks.reduce(function (s, b) { return s + b.length; }, 0);
      var eocd = new Uint8Array(22);
      var ev = new DataView(eocd.buffer);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(8, files.length, true);
      ev.setUint16(10, files.length, true);
      ev.setUint32(12, cdSize, true);
      ev.setUint32(16, offset, true);

      return new Blob(localChunks.concat(centralChunks, [eocd]), {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
    },

/* migrate 1957 - 1953
   __    ______   _______   ________          __    ______   _______    ______  
 _/  \  /      \ |       \ |        \       _/  \  /      \ |       \  /      \ 
|   $$ |  $$$$$$\| $$$$$$$  \$$$$$$$$      |   $$ |  $$$$$$\| $$$$$$$ |  $$$$$$\
 \$$$$ | $$__/ $$| $$____      /  $$        \$$$$ | $$__/ $$| $$____   \$$__| $$
  | $$  \$$    $$| $$    \    /  $$          | $$  \$$    $$| $$    \   |     $$
  | $$  _\$$$$$$$ \$$$$$$$\  /  $$           | $$  _\$$$$$$$ \$$$$$$$\ __\$$$$$\
 _| $$_|  \__/ $$|  \__| $$ /  $$           _| $$_|  \__/ $$|  \__| $$|  \__| $$
|   $$ \\$$    $$ \$$    $$|  $$           |   $$ \\$$    $$ \$$    $$ \$$    $$
 \$$$$$$ \$$$$$$   \$$$$$$  \$$             \$$$$$$ \$$$$$$   \$$$$$$   \$$$$$$                                                                                                                         
*/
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
// INFO UNTUK BACK END - SLOT INTEGRASI REST API MYSQL
// ----------------------------------------------------------------------------
// 2. Saat ini seluruh data disimpan bersih di localStorage ('kindergartenDB_v1').
// 3. Untuk menyambungkan ke database MySQL:
//    - Isi variabel BACKEND_API_URL di bawah dengan URL endpoint API MySQL kalian.
//    - Gunakan event 'kindergarten_db_updated' untuk mengirim perubahan ke MySQL,
//      dan timpa cache lokal lewat KindergartenDB.mergeRawState(jsonString) saat GET.
// ============================================================================
// === BACKEND_MYSQL_BRIDGE_START ===
(function () {
  if (window.__BA_BACKEND_BRIDGE__) return;
  window.__BA_BACKEND_BRIDGE__ = true;

  // [BACK END] Isi URL endpoint API MySQL di sini (misal: 'https://domain.com/api/index.php')
  var BACKEND_API_URL = ''; /* ISI */
  
  var DB_KEY = 'kindergartenDB_v1';

  window.BA_BACKEND_API_URL = BACKEND_API_URL;
  window.__BA_LOCAL_FALLBACK__ = !BACKEND_API_URL;
  window.__BA_SERVER_ENABLED__ = true;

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

  // Hook otomatis setiap kali data di Front End berubah (profil, berita, galeri, guru, biaya, PPDB)
  window.addEventListener('kindergarten_db_updated', function () {
    if (!BACKEND_API_URL) return;
    var snapshot = readLocal();
    if (!snapshot) return;

    // [BACK END] Sesuaikan payload/header fetch di bawah ini dengan API MySQL kalian: hapus komwn /* jika udah ready
    /*
    fetch(BACKEND_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync_state', data: snapshot })
    }).catch(function (err) { console.error('MySQL sync error:', err); });
    */
  });

  ensureSeededLocal();
})();
// === BACKEND_MYSQL_BRIDGE_END ===
