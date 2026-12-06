/* ============================================================================
   LOGIKA ANTARMUKA PORTAL PPDB ONLINE (ppdb_form.html)
   Terhubung langsung ke KindergartenDB (assets/js/db.js)
   ============================================================================ */
(function () {
  'use strict';

  KindergartenDB.init();
  var PAY_CFG = KindergartenDB.getPaymentSettings();

  var selectedScheme = 'DP';
  var selectedBankOpt = 1;
  var uploadedBase64 = '';
  var lastCreatedId = '';
  var lastKnownStatus = '';
  var lastKnownItemSnapshot = '';
  var lastRawDbSnapshot = '';
  var lastPayCfgSnapshot = '';

  var BULAN_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  function formatRp(n) {
    return 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
  }

  function parseRp(val) {
    return Number(String(val || '').replace(/\D/g, '')) || 0;
  }

  function getProgramConfig(progName) {
    var progs = (PAY_CFG && PAY_CFG.programs) || {};
    var cfg = progs[progName] || progs['Kelompok A (4-5 Tahun)'] || { minDp: 300000, items: [] };
    var total = (cfg.items || []).reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
    return {
      minDp: Number(cfg.minDp) || 0,
      items: cfg.items || [],
      total: total
    };
  }

  /* ---- Dropdown Tanggal Lahir (Tgl - Bulan - Tahun) ---- */
  function initBirthDateDropdowns() {
    var daySel = document.getElementById('bio-birthDay');
    var yearSel = document.getElementById('bio-birthYear');
    if (daySel && daySel.options.length <= 1) {
      for (var d = 1; d <= 31; d++) {
        daySel.add(new Option(String(d), String(d).padStart(2, '0')));
      }
    }
    if (yearSel && yearSel.options.length <= 1) {
      var nowYear = new Date().getFullYear();
      for (var y = nowYear - 2; y >= nowYear - 8; y--) {
        yearSel.add(new Option(String(y), String(y)));
      }
    }
  }

  function syncBirthDateFromSelects() {
    var daySel = document.getElementById('bio-birthDay');
    var monthSel = document.getElementById('bio-birthMonth');
    var yearSel = document.getElementById('bio-birthYear');
    var hiddenEl = document.getElementById('bio-birthDate');
    var hintEl = document.getElementById('bio-age-hint');
    if (!daySel || !monthSel || !yearSel || !hiddenEl) return;

    var d = daySel.value;
    var m = monthSel.value;
    var y = yearSel.value;

    if (m && y) {
      var maxDay = new Date(Number(y), Number(m), 0).getDate();
      if (d && Number(d) > maxDay) {
        d = String(maxDay).padStart(2, '0');
        daySel.value = d;
      }
    }

    if (d && m && y) {
      hiddenEl.value = y + '-' + m + '-' + d;
      if (hintEl) {
        var birth = new Date(Number(y), Number(m) - 1, Number(d));
        var now = new Date();
        var years = now.getFullYear() - birth.getFullYear();
        var months = now.getMonth() - birth.getMonth();
        if (now.getDate() < birth.getDate()) months--;
        if (months < 0) { years--; months += 12; }
        hintEl.textContent = 'Usia anak: ' + years + ' tahun ' + months + ' bulan';
      }
    } else {
      hiddenEl.value = '';
      if (hintEl) hintEl.textContent = 'Pilih tanggal, bulan, dan tahun lahir anak';
    }
  }

  function setBirthDateSelects(isoDate) {
    initBirthDateDropdowns();
    var daySel = document.getElementById('bio-birthDay');
    var monthSel = document.getElementById('bio-birthMonth');
    var yearSel = document.getElementById('bio-birthYear');
    if (!daySel || !monthSel || !yearSel) return;

    var parts = String(isoDate || '').split('-');
    if (parts.length === 3) {
      if (!Array.from(yearSel.options).some(function (o) { return o.value === parts[0]; })) {
        yearSel.add(new Option(parts[0], parts[0]));
      }
      yearSel.value = parts[0];
      monthSel.value = parts[1];
      daySel.value = parts[2];
    } else {
      yearSel.value = '';
      monthSel.value = '';
      daySel.value = '';
    }
    syncBirthDateFromSelects();
  }

  function formatTanggalIndo(isoDate) {
    var parts = String(isoDate || '').split('-');
    if (parts.length !== 3) return isoDate || '-';
    return Number(parts[2]) + ' ' + (BULAN_ID[Number(parts[1]) - 1] || parts[1]) + ' ' + parts[0];
  }

  /* ---- Rekening & Kalkulator Biaya ---- */
  function selectBankOption(opt) {
    selectedBankOpt = opt === 2 ? 2 : 1;
    document.getElementById('opt-bank-1').classList.toggle('active', selectedBankOpt === 1);
    document.getElementById('opt-bank-2').classList.toggle('active', selectedBankOpt === 2);
  }

  function initBankUI() {
    if (KindergartenDB.reload) KindergartenDB.reload();
    PAY_CFG = KindergartenDB.getPaymentSettings();
    document.getElementById('disp-bank-name-1').textContent = PAY_CFG.bankName || 'BANK SYARIAH INDONESIA (BSI)';
    document.getElementById('disp-rek-num-1').textContent = PAY_CFG.accountNumber || '7297224586';
    document.getElementById('disp-rek-owner-1').textContent = PAY_CFG.accountHolder || 'Putri Mardika Mardayanti';

    document.getElementById('disp-bank-name-2').textContent = PAY_CFG.bankName2 || 'BANK RAKYAT INDONESIA (BRI)';
    document.getElementById('disp-rek-num-2').textContent = PAY_CFG.accountNumber2 || '006701006532536';
    document.getElementById('disp-rek-owner-2').textContent = PAY_CFG.accountHolder2 || PAY_CFG.accountHolder || 'Putri Mardika Mardayanti';

    document.getElementById('disp-rek-owner-note').textContent = PAY_CFG.accountHolder || 'Putri Mardika Mardayanti';
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  function updateFeeSummary() {
    var prog = document.getElementById('in-programClass').value;
    var cfg = getProgramConfig(prog);
    var amountInput = document.getElementById('in-dpAmount');
    var hintEl = document.getElementById('dp-min-hint');

    document.getElementById('sum-prog-title').textContent = prog;
    document.getElementById('fee-list-body').innerHTML = cfg.items.map(function (it) {
      return '<tr><td>' + it.name + '</td><td class="text-right"><strong>' + formatRp(it.amount) + '</strong></td></tr>';
    }).join('') + '<tr class="fee-total"><td>Total Biaya Awal Masuk</td><td class="text-right">' + formatRp(cfg.total) + '</td></tr>';

    document.getElementById('sum-scheme-txt').textContent = selectedScheme === 'LUNAS' ? 'Bayar Lunas Sekaligus' : 'Uang Muka (DP)';
    document.getElementById('sum-min-dp').textContent = formatRp(cfg.minDp);

    if (selectedScheme === 'LUNAS') {
      amountInput.value = formatRp(cfg.total);
      amountInput.readOnly = true;
      hintEl.textContent = 'Pembayaran Lunas sesuai total biaya masuk (' + formatRp(cfg.total) + ')';
      document.getElementById('sum-pay-now').textContent = formatRp(cfg.total);
      document.getElementById('sum-remaining').textContent = formatRp(0);
    } else {
      amountInput.readOnly = false;
      amountInput.value = formatRp(cfg.minDp);
      hintEl.textContent = 'Minimal DP: ' + formatRp(cfg.minDp) + ' (boleh lebih hingga ' + formatRp(cfg.total) + ')';
      document.getElementById('sum-pay-now').textContent = formatRp(cfg.minDp);
      document.getElementById('sum-remaining').textContent = formatRp(Math.max(0, cfg.total - cfg.minDp));
    }
  }

  function onDpAmountInput(el) {
    if (selectedScheme === 'LUNAS') return;
    var prog = document.getElementById('in-programClass').value;
    var cfg = getProgramConfig(prog);
    var typed = parseRp(el.value);
    document.getElementById('sum-pay-now').textContent = formatRp(typed);
    document.getElementById('sum-remaining').textContent = formatRp(Math.max(0, cfg.total - typed));
  }

  function selectScheme(sc) {
    selectedScheme = sc;
    document.getElementById('opt-dp').classList.toggle('active', sc === 'DP');
    document.getElementById('opt-lunas').classList.toggle('active', sc === 'LUNAS');
    updateFeeSummary();
  }

  function switchTab(tab) {
    var isReg = tab === 'reg';
    document.getElementById('view-reg').classList.toggle('hidden', !isReg);
    document.getElementById('view-portal').classList.toggle('hidden', isReg);
    document.getElementById('tab-reg').classList.toggle('active', isReg);
    document.getElementById('tab-portal').classList.toggle('active', !isReg);
    document.getElementById('st-1').classList.toggle('active', isReg);
    document.getElementById('st-2').classList.toggle('active', !isReg);
    if (!isReg) {
      var qInput = document.getElementById('portal-query');
      if (!qInput.value.trim() && lastCreatedId) {
        qInput.value = lastCreatedId;
      }
      if (qInput.value.trim()) {
        handleSearchPortal(null, true);
      }
    }
  }

  function copyText(txt, btn) {
    navigator.clipboard.writeText(txt).then(function () {
      var old = btn.textContent;
      btn.textContent = 'Tersalin!';
      setTimeout(function () { btn.textContent = old; }, 1400);
    });
  }

  function previewUpload(input, imgId) {
    var file = input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        var maxW = 640;
        var scale = img.width > maxW ? (maxW / img.width) : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        uploadedBase64 = canvas.toDataURL('image/jpeg', 0.62);
        var prev = document.getElementById(imgId);
        prev.src = uploadedBase64;
        prev.style.display = 'block';
        var hint = document.getElementById(imgId + '-hint');
        if (hint) hint.style.display = 'none';
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---- Tahap 1: Kirim Pendaftaran Awal ---- */
  function handleSubmitAwal(e) {
    e.preventDefault();
    var prog = document.getElementById('in-programClass').value;
    var cfg = getProgramConfig(prog);
    var paidNum = parseRp(document.getElementById('in-dpAmount').value);

    if (selectedScheme === 'DP' && paidNum < cfg.minDp) {
      alert('Nominal DP minimal untuk ' + prog + ' adalah ' + formatRp(cfg.minDp) + '.');
      document.getElementById('in-dpAmount').focus();
      return;
    }

    if (!uploadedBase64) {
      alert('Silakan unggah foto bukti transfer terlebih dahulu.');
      return;
    }

    var targetBankLabel = selectedBankOpt === 2
      ? (PAY_CFG.bankName2 || 'BRI') + ' (' + (PAY_CFG.accountNumber2 || '006701006532536') + ')'
      : (PAY_CFG.bankName || 'BSI') + ' (' + (PAY_CFG.accountNumber || '7297224586') + ')';
    var senderTxt = document.getElementById('in-sender').value.trim() + ' → ' + targetBankLabel;

    var created = KindergartenDB.addPPDB({
      childName: document.getElementById('in-childName').value.trim(),
      programClass: prog,
      parentName: document.getElementById('in-parentName').value.trim(),
      parentPhone: document.getElementById('in-parentPhone').value.trim(),
      targetBank: targetBankLabel,
      paymentScheme: selectedScheme,
      dpAmount: formatRp(paidNum),
      dpNumeric: paidNum,
      totalFeeNumeric: cfg.total,
      dpSender: senderTxt,
      dpProof: uploadedBase64,
      pelunasanAmount: '',
      pelunasanSender: '',
      pelunasanProof: '',
      nickname: '',
      gender: '-',
      birthPlace: '',
      birthDate: '',
      childNik: '',
      parentJob: '',
      address: '',
      formCompleted: false
    });

    if (!created) {
      alert('Pendaftaran gagal disimpan karena memori penyimpanan browser penuh. Silakan kompres foto bukti transfer atau hapus data lama di Admin.');
      return;
    }

    lastCreatedId = created.id;
    try { sessionStorage.setItem('ba_last_ppdb_id', created.id); } catch (err) {}
    uploadedBase64 = '';
    document.getElementById('out-reg-id').textContent = created.id;
    document.getElementById('out-reg-amount').textContent = created.dpAmount + (selectedScheme === 'LUNAS' ? ' (Lunas)' : ' (DP)');
    document.getElementById('reg-form-wrap').classList.add('hidden');
    document.getElementById('reg-success-wrap').classList.remove('hidden');
    document.getElementById('st-1').classList.add('done');
    document.getElementById('st-2').classList.add('active');
  }

  function resetRegForm() {
    document.getElementById('form-ppdb-awal').reset();
    uploadedBase64 = '';
    document.getElementById('prev-t1').style.display = 'none';
    document.getElementById('prev-t1-hint').style.display = 'inline';
    document.getElementById('reg-success-wrap').classList.add('hidden');
    document.getElementById('reg-form-wrap').classList.remove('hidden');
    selectScheme('DP');
  }

  function goToPortalWithId() {
    switchTab('portal');
    document.getElementById('portal-query').value = lastCreatedId;
    handleSearchPortal();
  }

  /* ---- Tahap 2-4: Portal Cek Status, Biodata, Pelunasan & Kuitansi ---- */
  function capturePortalDraftInputs() {
    var draft = { values: {}, activeId: document.activeElement ? document.activeElement.id : '' };
    var box = document.getElementById('portal-result');
    if (!box) return draft;
    box.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.id || el.type === 'hidden' || el.type === 'file') return;
      if (el.value && el.value.trim() !== '') {
        draft.values[el.id] = el.value;
      }
    });
    return draft;
  }

  function restorePortalDraftInputs(draft) {
    if (!draft || !draft.values) return;
    Object.keys(draft.values).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (!el.value || el.value.trim() === '' || draft.activeId === id) {
        el.value = draft.values[id];
      }
    });
    syncBirthDateFromSelects();
  }

  function updatePortalSyncTimestamp(manualTriggered) {
    var lbl = document.getElementById('portal-sync-text');
    if (!lbl) return;
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    var ss = String(now.getSeconds()).padStart(2, '0');
    lbl.textContent = (manualTriggered ? '✓ Status terbaru dimuat' : 'Tersinkron otomatis') + ' • Pukul ' + hh + ':' + mm + ':' + ss;
  }

  function handleSearchPortal(e, silent) {
    if (e) e.preventDefault();
    if (KindergartenDB.reload) KindergartenDB.reload();

    var qInput = document.getElementById('portal-query');
    var activeIdVal = (document.getElementById('active-ppdb-id').value || '').trim().toLowerCase();
    var q = (qInput ? qInput.value : '').trim().toLowerCase() || activeIdVal;
    if (!q) return;

    var draftInputs = silent ? capturePortalDraftInputs() : null;

    PAY_CFG = KindergartenDB.getPaymentSettings();
    var list = KindergartenDB.getPPDB();
    var qDigits = q.replace(/\D/g, '');
    var item = list.find(function (x) {
      var pDigits = (x.parentPhone || '').replace(/\D/g, '');
      return (x.id && x.id.toLowerCase() === q) || (qDigits.length >= 6 && pDigits === qDigits);
    });

    var resBox = document.getElementById('portal-result');
    if (!item) {
      if (!silent) alert('Data pendaftaran tidak ditemukan. Pastikan Nomor Registrasi atau Nomor WhatsApp sudah benar.');
      resBox.classList.add('hidden');
      lastKnownStatus = '';
      lastKnownItemSnapshot = '';
      return;
    }

    lastKnownStatus = item.status || '';
    lastKnownItemSnapshot = JSON.stringify(item);
    lastCreatedId = item.id;
    try { sessionStorage.setItem('ba_last_ppdb_id', item.id); } catch (err) {}
    resBox.classList.remove('hidden');
    document.getElementById('active-ppdb-id').value = item.id;
    updatePortalSyncTimestamp(!silent);
    if (draftInputs) {
      setTimeout(function () { restorePortalDraftInputs(draftInputs); }, 0);
    }

    document.getElementById('p-meta').textContent = item.id + ' • Tanggal Daftar: ' + (item.registerDate || '-');
    document.getElementById('p-child-name').textContent = item.childName + ' — ' + item.programClass;
    document.getElementById('p-parent-info').textContent = 'Orang Tua / Wali: ' + item.parentName + ' • WhatsApp: ' + item.parentPhone;

    var isFullScheme = item.paymentScheme === 'LUNAS' || (item.dpAmount || '').indexOf('Lunas') !== -1;
    document.getElementById('p-scheme-info').textContent = isFullScheme ? 'Bayar Lunas Sekaligus' : 'Uang Muka (DP)';
    document.getElementById('p-dp-info').textContent = item.dpAmount || '-';
    document.getElementById('p-bio-info').textContent = item.formCompleted ? 'Sudah Lengkap ✓' : 'Belum Diisi';

    var badgeEl = document.getElementById('p-status-badge');
    var alertEl = document.getElementById('p-alert-area');
    var reupBox = document.getElementById('p-reupload-box');
    var bioBox = document.getElementById('p-biodata-box');
    var pelBox = document.getElementById('p-pelunasan-box');
    var rcpBox = document.getElementById('p-receipt-box');

    reupBox.classList.add('hidden');
    bioBox.classList.add('hidden');
    pelBox.classList.add('hidden');
    rcpBox.classList.add('hidden');

    document.getElementById('st-1').classList.add('done');
    document.getElementById('st-2').classList.add('done');

    var isVerified = (
      item.status === 'DP Terverifikasi' ||
      item.status === 'Menunggu Verifikasi Pelunasan' ||
      item.status === 'Lunas & Diterima' ||
      item.status === 'Diterima'
    );

    if (isVerified) {
      badgeEl.innerHTML = '<span class="st-pill st-ok">✓ ' + item.status + '</span>';
      document.getElementById('st-3').classList.add('active');

      bioBox.classList.remove('hidden');
      document.getElementById('bio-nickname').value = item.nickname || '';
      document.getElementById('bio-gender').value = (item.gender && item.gender !== '-') ? item.gender : '';
      document.getElementById('bio-birthPlace').value = item.birthPlace || '';
      setBirthDateSelects(item.birthDate || '');
      document.getElementById('bio-nik').value = item.childNik || '';
      document.getElementById('bio-job').value = item.parentJob || '';
      document.getElementById('bio-address').value = item.address || '';

      var isAlreadyLunas = (item.status === 'Lunas & Diterima' || item.status === 'Diterima' || isFullScheme);

      if (!isAlreadyLunas && item.status !== 'Menunggu Verifikasi Pelunasan') {
        var cfg = getProgramConfig(item.programClass);
        var totalBiaya = Number(item.totalFeeNumeric) || cfg.total;
        var sudahBayar = Number(item.dpNumeric) || parseRp(item.dpAmount) || cfg.minDp;
        var sisa = Math.max(0, totalBiaya - sudahBayar);

        alertEl.innerHTML = '<div class="msg-box msg-ok"><strong>Pembayaran DP Terverifikasi!</strong> Silakan lengkapi biodata calon siswa di bawah ini. Untuk pelunasan sisa biaya, unggah bukti transfer pelunasan pada kolom di bawah.</div>';
        pelBox.classList.remove('hidden');
        document.getElementById('pel-sisa-txt').textContent = formatRp(sisa);
        document.getElementById('pel-rek-txt').textContent =
          (PAY_CFG.bankName || 'BSI') + ' ' + (PAY_CFG.accountNumber || '7297224586') +
          ' atau ' +
          (PAY_CFG.bankName2 || 'BRI') + ' ' + (PAY_CFG.accountNumber2 || '006701006532536') +
          ' a.n. ' + (PAY_CFG.accountHolder || 'Putri Mardika Mardayanti');
        document.getElementById('pel-amount').value = formatRp(sisa);
      } else if (item.status === 'Menunggu Verifikasi Pelunasan') {
        alertEl.innerHTML = '<div class="msg-box msg-wait"><strong>Bukti Pelunasan Sedang Diverifikasi Admin.</strong> Status lunas akan aktif setelah diverifikasi oleh panitia PPDB.</div>';
      } else {
        alertEl.innerHTML = '<div class="msg-box msg-ok"><strong>Administrasi Lengkap &amp; Terverifikasi!</strong> Silakan cetak kartu bukti pendaftaran &amp; pembayaran di bagian bawah.</div>';
        document.getElementById('st-3').classList.add('done');
        document.getElementById('st-4').classList.add('active', 'done');
      }

      rcpBox.classList.remove('hidden');
      renderReceipt(item, isAlreadyLunas);
    } else if (item.status === 'Ditolak') {
      badgeEl.innerHTML = '<span class="st-pill st-no">✕ Ditolak</span>';
      alertEl.innerHTML = '<div class="msg-box msg-err"><strong>Verifikasi Ditolak.</strong> Catatan Panitia: ' + (item.notes || 'Foto bukti transfer kurang jelas atau nominal tidak sesuai. Silakan unggah ulang.') + '</div>';
      reupBox.classList.remove('hidden');
    } else if (item.status === 'Cadangan') {
      badgeEl.innerHTML = '<span class="st-pill st-wait">⏳ Cadangan</span>';
      alertEl.innerHTML = '<div class="msg-box msg-wait"><strong>Status Pendaftaran: Cadangan.</strong> ' + (item.notes ? 'Catatan Panitia: ' + item.notes : 'Data Anda masuk dalam daftar cadangan panitia PPDB.') + '</div>';
    } else {
      badgeEl.innerHTML = '<span class="st-pill st-wait">⏳ ' + (item.status || 'Menunggu Verifikasi') + '</span>';
      alertEl.innerHTML = '<div class="msg-box msg-wait"><strong>Sedang Menunggu Verifikasi Panitia PPDB.</strong> Formulir biodata lengkap dan kartu bukti pendaftaran akan otomatis terbuka setelah bukti transfer diverifikasi.</div>';
    }
  }

  function submitReupload() {
    if (!uploadedBase64) {
      alert('Pilih foto bukti transfer baru terlebih dahulu.');
      return;
    }
    var id = document.getElementById('active-ppdb-id').value;
    KindergartenDB.updatePPDB(id, {
      dpProof: uploadedBase64,
      status: 'Menunggu Verifikasi',
      notes: 'Bukti transfer diunggah ulang oleh wali murid.'
    });
    uploadedBase64 = '';
    alert('Bukti transfer ulang berhasil dikirim!');
    handleSearchPortal();
  }

  function submitBiodata(e) {
    e.preventDefault();
    syncBirthDateFromSelects();
    var birthIso = document.getElementById('bio-birthDate').value;
    if (!birthIso) {
      alert('Silakan pilih tanggal, bulan, dan tahun lahir anak secara lengkap.');
      return;
    }
    var id = document.getElementById('active-ppdb-id').value;
    KindergartenDB.updatePPDB(id, {
      nickname: document.getElementById('bio-nickname').value.trim(),
      gender: document.getElementById('bio-gender').value,
      birthPlace: document.getElementById('bio-birthPlace').value.trim(),
      birthDate: birthIso,
      childNik: document.getElementById('bio-nik').value.trim(),
      parentJob: document.getElementById('bio-job').value.trim(),
      address: document.getElementById('bio-address').value.trim(),
      formCompleted: true
    });
    alert('Biodata calon siswa berhasil disimpan!');
    handleSearchPortal();
  }

  function submitPelunasan(e) {
    e.preventDefault();
    if (!uploadedBase64) {
      alert('Pilih foto bukti transfer pelunasan terlebih dahulu.');
      return;
    }
    var id = document.getElementById('active-ppdb-id').value;
    KindergartenDB.updatePPDB(id, {
      pelunasanAmount: document.getElementById('pel-amount').value.trim(),
      pelunasanSender: document.getElementById('pel-sender').value.trim(),
      pelunasanProof: uploadedBase64,
      status: 'Menunggu Verifikasi Pelunasan'
    });
    uploadedBase64 = '';
    alert('Bukti pelunasan berhasil dikirim! Menunggu verifikasi panitia.');
    handleSearchPortal();
  }

  function renderReceipt(item, isLunas) {
    document.getElementById('rcp-reg').textContent = item.id;
    document.getElementById('rcp-child').textContent = item.childName;
    document.getElementById('rcp-nick').textContent = item.nickname || '-';
    document.getElementById('rcp-prog').textContent = item.programClass;
    document.getElementById('rcp-ttl').textContent = (item.birthPlace || '-') + ', ' + formatTanggalIndo(item.birthDate);
    document.getElementById('rcp-parent').textContent = item.parentName;
    document.getElementById('rcp-phone').textContent = item.parentPhone;
    document.getElementById('rcp-addr').textContent = item.address || '-';
    document.getElementById('rcp-dp').textContent = (item.dpAmount || '-') + (item.dpSender ? ' — Pengirim: ' + item.dpSender : '');
    document.getElementById('rcp-date').textContent = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    var pelRow = document.getElementById('rcp-pel-row');
    if (item.pelunasanAmount) {
      pelRow.classList.remove('hidden');
      document.getElementById('rcp-pel').textContent = item.pelunasanAmount + (item.pelunasanSender ? ' — Pengirim: ' + item.pelunasanSender : '');
    } else {
      pelRow.classList.add('hidden');
    }

    var stamp = document.getElementById('rcp-stamp');
    if (isLunas) {
      stamp.textContent = 'LUNAS & DITERIMA';
      stamp.style.borderColor = '#059669';
      stamp.style.color = '#059669';
    } else {
      stamp.textContent = 'DP TERVERIFIKASI';
      stamp.style.borderColor = '#d97706';
      stamp.style.color = '#d97706';
    }

    var waNum = (PAY_CFG && PAY_CFG.waAdmin) ? PAY_CFG.waAdmin : '6285648409001';
    var waText = "Assalamu'alaikum Panitia PPDB Bustanul Athfal 'Aisyiyah Pacitan.\nKonfirmasi Data Pendaftaran:\n- No. Reg: " + item.id + "\n- Nama Anak: " + item.childName + "\n- Jenjang: " + item.programClass + "\n- Pembayaran: " + (item.dpAmount || '-') + "\n- Status: " + item.status;
    document.getElementById('p-wa-confirm').href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(waText);
  }

  /* ---- Sinkronisasi Live Antar Tab & Admin ---- */
  function syncLivePPDBState() {
    if (KindergartenDB.reload) KindergartenDB.reload();
    lastRawDbSnapshot = localStorage.getItem('kindergartenDB_v1') || '';

    var latestPayCfg = KindergartenDB.getPaymentSettings();
    var latestPaySnap = JSON.stringify(latestPayCfg || {});
    if (latestPaySnap !== lastPayCfgSnapshot) {
      lastPayCfgSnapshot = latestPaySnap;
      initBankUI();
      updateFeeSummary();
    }

    if (lastCreatedId && !document.getElementById('reg-success-wrap').classList.contains('hidden')) {
      var regItem = KindergartenDB.getPPDBById(lastCreatedId);
      var regStatusEl = document.getElementById('out-reg-status');
      var regAlertEl = document.getElementById('out-reg-live-alert');
      if (regItem && regStatusEl) {
        if (regItem.status !== 'Menunggu Verifikasi') {
          regStatusEl.textContent = (regItem.status === 'Ditolak' ? '✕ ' : '✓ ') + regItem.status;
          regStatusEl.className = 'st-pill ' + (regItem.status === 'Ditolak' ? 'st-no' : 'st-ok');
          document.getElementById('st-2').classList.add('done');
          if (regAlertEl) {
            regAlertEl.classList.remove('hidden');
            regAlertEl.innerHTML = regItem.status === 'Ditolak'
              ? '<div class="msg-box msg-err"><strong>Verifikasi Ditolak Admin.</strong> Klik tombol <em>Cek Status &amp; Lanjutkan</em> di bawah untuk mengunggah ulang bukti transfer.</div>'
              : '<div class="msg-box msg-ok"><strong>Status Diperbarui Admin (' + regItem.status + ')!</strong> Klik tombol <em>Cek Status &amp; Lanjutkan</em> di bawah untuk melanjutkan.</div>';
          }
        } else {
          regStatusEl.textContent = 'Menunggu Verifikasi';
          regStatusEl.className = 'st-pill st-wait';
        }
      }
    }

    var portalVisible = !document.getElementById('view-portal').classList.contains('hidden');
    var activeId = document.getElementById('active-ppdb-id').value;

    if (portalVisible && activeId) {
      var currentItem = KindergartenDB.getPPDBById(activeId);
      var currentSnap = currentItem ? JSON.stringify(currentItem) : '';
      if (currentItem && currentSnap !== lastKnownItemSnapshot) {
        handleSearchPortal(null, true);
      }
    }
  }

  function pushStateToOpener() {
    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage({
          type: 'KINDERGARTEN_DB_SYNC',
          raw: localStorage.getItem('kindergartenDB_v1') || ''
        }, '*');
      } catch (err) {}
    }
  }

  window.addEventListener('kindergarten_db_updated', function () {
    syncLivePPDBState();
    pushStateToOpener();
  });
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === 'kindergartenDB_v1') syncLivePPDBState();
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncLivePPDBState();
  });
  window.addEventListener('focus', syncLivePPDBState);
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'KINDERGARTEN_DB_SYNC' && e.data.raw && window.KindergartenDB && KindergartenDB.mergeRawState) {
      KindergartenDB.mergeRawState(e.data.raw);
    }
  });

  lastRawDbSnapshot = localStorage.getItem('kindergartenDB_v1') || '';
  setInterval(function () {
    var currentRaw = localStorage.getItem('kindergartenDB_v1') || '';
    if (currentRaw !== lastRawDbSnapshot) {
      lastRawDbSnapshot = currentRaw;
      syncLivePPDBState();
    }
  }, 1000);

  /* ---- Menu Mobile & Inisialisasi ---- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  initBirthDateDropdowns();
  initBankUI();
  updateFeeSummary();
  lastPayCfgSnapshot = JSON.stringify(PAY_CFG || {});

  try {
    var savedSessionId = sessionStorage.getItem('ba_last_ppdb_id');
    if (savedSessionId && KindergartenDB.getPPDBById(savedSessionId)) {
      lastCreatedId = savedSessionId;
      var qInit = document.getElementById('portal-query');
      if (qInit && !qInit.value) qInit.value = savedSessionId;
    }
  } catch (err) {}

  if (location.protocol === 'file:') {
    var wrap = document.querySelector('.ppdb-wrap');
    if (wrap && !document.getElementById('file-protocol-warn')) {
      var warn = document.createElement('div');
      warn.id = 'file-protocol-warn';
      warn.style.cssText = 'background:#fef3c7;border:1.5px solid #f59e0b;color:#92400e;padding:12px 16px;border-radius:14px;margin-bottom:16px;font-size:.82rem;line-height:1.5;';
      warn.innerHTML = '<strong>Perhatian Mode File Lokal (file:///):</strong> Browser memisahkan penyimpanan antar file HTML jika dibuka langsung tanpa server lokal. Jalankan lewat <strong>VS Code Live Server / http://localhost</strong> agar data pendaftaran otomatis muncul di <code>admin.html</code>.';
      wrap.insertBefore(warn, wrap.firstChild);
    }
  }

  /* ---- Ekspos Fungsi ke Global Scope untuk Handler HTML ---- */
  window.selectBankOption = selectBankOption;
  window.updateFeeSummary = updateFeeSummary;
  window.onDpAmountInput = onDpAmountInput;
  window.selectScheme = selectScheme;
  window.switchTab = switchTab;
  window.copyText = copyText;
  window.previewUpload = previewUpload;
  window.handleSubmitAwal = handleSubmitAwal;
  window.resetRegForm = resetRegForm;
  window.goToPortalWithId = goToPortalWithId;
  window.handleSearchPortal = handleSearchPortal;
  window.submitReupload = submitReupload;
  window.submitBiodata = submitBiodata;
  window.submitPelunasan = submitPelunasan;
  window.syncBirthDateFromSelects = syncBirthDateFromSelects;
})();
