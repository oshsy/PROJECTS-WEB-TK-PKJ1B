/**
 * Kindergarten Admin Dashboard - Core Application Logic
 * Menangani semua modul: Overview, Profil, Berita, Galeri, Guru, PPDB, Pengaturan Biaya, & Inbox
 *
 * ============================================================================
 * INFO FROM FRONT END 3 - PETA KONEKSI KE GOOGLE APPS SCRIPT (BACKEND)
 * ----------------------------------------------------------------------------
 * File ini terhubung ke Apps Script melalui jembatan helper di assets/js/db.js:
 * 1. Profil, Galeri, Guru, & Verifikasi PPDB -> otomatis dikirim via
 *    action: 'admin_push' (Kode.gs -> admin_cust_biaya.gs).
 * 2. Pengaturan Rekening & Biaya PPDB -> dikirim modular via
 *    action: 'update_payment_settings' (Kode.gs -> admin_cust_biaya.gs).
 * 3. Tambah/Edit/Hapus Pengumuman -> dikirim modular via
 *    action: 'save_article' & 'delete_article' (Kode.gs -> admin_pengumuman.gs).
 * 4. Saklar Server ON/OFF -> dikirim via
 *    action: 'toggle_server_status' (Kode.gs -> login_admin.gs).
 * 5. Jika deployment Apps Script dihapus/offline, seluruh aksi otomatis
 *    berjalan mulus memakai localStorage (window.__BA_LOCAL_FALLBACK__).
 * ============================================================================
 */

const AdminState = {
  currentTab: 'overview',
  activeEditingId: null,
  activeItemType: null
};

document.addEventListener('DOMContentLoaded', () => {
  if (window.KindergartenDB) {
    KindergartenDB.init();
  }

  const hash = window.location.hash.replace('#', '');
  // <!-- EDIT/ADD FRONT END 3 -->
  const validTabs = ['overview', 'profile', 'articles', 'gallery', 'teachers', 'ppdb', 'payment-settings'];
  // <!-- END EDIT/ADD FRONT END 3 -->
  if (validTabs.includes(hash)) {
    switchTab(hash);
  } else {
    switchTab('overview');
  }

  setupNavigationEvents();
  setupImageUploadHelpers();
  updateHeaderInfo();

  initAdminLiveSync();
});

let lastAdminDbRaw = '';
let knownPPDBIds = new Set();

function seedKnownPPDBIds() {
  const list = KindergartenDB.getPPDB() || [];
  knownPPDBIds = new Set(list.map(x => x.id));
}

function updateAdminSyncLabel(manual) {
  const lbl = document.getElementById('admin-ppdb-sync-text');
  if (!lbl) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  lbl.textContent = (manual ? '✓ Diperbarui' : 'Live Sync') + ` • ${hh}:${mm}:${ss}`;
}

function syncOpenPPDBModal() {
  const modal = document.getElementById('ppdb-detail-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  const id = getInputValue('ppdb-verify-id');
  if (!id) return;
  const item = KindergartenDB.getPPDBById(id);
  if (!item) return;

  document.getElementById('ppdb-detail-childname').textContent = item.childName;
  document.getElementById('ppdb-detail-nickname').textContent = item.nickname || '-';
  document.getElementById('ppdb-detail-gender').textContent = item.gender || '-';
  document.getElementById('ppdb-detail-ttl').textContent = `${item.birthPlace || '-'}, ${item.birthDate || '-'}`;
  document.getElementById('ppdb-detail-program').textContent = item.programClass;
  document.getElementById('ppdb-detail-regdate').textContent = item.registerDate;
  document.getElementById('ppdb-detail-parentname').textContent = item.parentName;
  document.getElementById('ppdb-detail-parentjob').textContent = item.parentJob || '-';
  document.getElementById('ppdb-detail-phone').textContent = item.parentPhone;
  document.getElementById('ppdb-detail-address').textContent = item.address || '-';

  const nikEl = document.getElementById('ppdb-detail-nik');
  if (nikEl) nikEl.textContent = item.childNik || '-';

  const dpAmt = document.getElementById('ppdb-detail-dpamount');
  const dpSnd = document.getElementById('ppdb-detail-dpsender');
  const dpWrap = document.getElementById('ppdb-detail-dpwrap');
  const dpImg = document.getElementById('ppdb-detail-dpproof');
  const fState = document.getElementById('ppdb-detail-formstate');

  if (dpAmt) dpAmt.textContent = item.dpAmount || 'Belum diisi';
  if (dpSnd) dpSnd.textContent = item.dpSender || '-';
  if (fState) fState.textContent = item.formCompleted ? 'Biodata Lengkap ✓' : 'Tahap 1 (Transfer Awal)';
  if (dpWrap && dpImg && item.dpProof) {
    dpImg.src = item.dpProof;
    dpWrap.classList.remove('hidden');
  }

  const pelBox = document.getElementById('ppdb-detail-pelunasanbox');
  const pelAmt = document.getElementById('ppdb-detail-pelunasanamount');
  const pelSnd = document.getElementById('ppdb-detail-pelunasansender');
  const pelImg = document.getElementById('ppdb-detail-pelunasanproof');
  if (pelBox && (item.pelunasanProof || item.pelunasanAmount)) {
    pelBox.classList.remove('hidden');
    if (pelAmt) pelAmt.textContent = item.pelunasanAmount || '-';
    if (pelSnd) pelSnd.textContent = item.pelunasanSender || '-';
    if (pelImg && item.pelunasanProof) pelImg.src = item.pelunasanProof;
  }
}

function syncAdminLiveState(manualTriggered = false) {
  if (KindergartenDB.reload) KindergartenDB.reload();
  lastAdminDbRaw = localStorage.getItem('kindergartenDB_v1') || '';

  const currentList = KindergartenDB.getPPDB() || [];
  const newlyArrived = currentList.filter(x => x && x.id && !knownPPDBIds.has(x.id));
  if (newlyArrived.length > 0) {
    newlyArrived.forEach(x => {
      showToast(`Pendaftar PPDB baru masuk: ${x.childName} (${x.programClass})`, 'info');
    });
  }
  knownPPDBIds = new Set(currentList.map(x => x.id));

  updateHeaderInfo();
  updateAdminSyncLabel(manualTriggered);

  if (manualTriggered) {
    refreshCurrentView();
    syncOpenPPDBModal();
    showToast('Data dashboard berhasil disegarkan.', 'success');
    return;
  }

  // Refresh otomatis pada tab tampilan data (tanpa menimpa input form yang sedang diketik admin)
  if (AdminState.currentTab === 'overview' || AdminState.currentTab === 'ppdb') {
    refreshCurrentView();
  }
  syncOpenPPDBModal();
}

function initAdminLiveSync() {
  seedKnownPPDBIds();
  lastAdminDbRaw = localStorage.getItem('kindergartenDB_v1') || '';
  updateAdminSyncLabel(false);

  window.addEventListener('kindergarten_db_updated', () => {
    syncAdminLiveState(false);
  });
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === 'kindergartenDB_v1') {
      syncAdminLiveState(false);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncAdminLiveState(false);
  });
  window.addEventListener('focus', () => {
    syncAdminLiveState(false);
  });

  setInterval(() => {
    const currentRaw = localStorage.getItem('kindergartenDB_v1') || '';
    if (currentRaw !== lastAdminDbRaw) {
      lastAdminDbRaw = currentRaw;
      syncAdminLiveState(false);
    }
  }, 1000);
}

function updateHeaderInfo() {
  const profile = KindergartenDB.getProfile();
  const schoolNameEls = document.querySelectorAll('.admin-school-name');
  // <!-- EDIT/ADD FRONT END 3 -->
  schoolNameEls.forEach(el => el.textContent = profile.name || "Bustanul Athfal 'Aisyiyah Pacitan");
  // <!-- END EDIT/ADD FRONT END 3 -->

  const stats = KindergartenDB.getStats();

  const ppdbBadges = document.querySelectorAll('.ppdb-pending-count');
  ppdbBadges.forEach(el => {
    el.textContent = stats.pendingStudents;
    if (stats.pendingStudents > 0) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });
}

function switchTab(tabId) {
  AdminState.currentTab = tabId;
  window.location.hash = tabId;

  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('bg-teal-600', 'text-white', 'shadow-md', 'shadow-teal-600/20');
      btn.classList.remove('text-slate-600', 'hover:bg-teal-50', 'hover:text-teal-700');
    } else {
      btn.classList.remove('bg-teal-600', 'text-white', 'shadow-md', 'shadow-teal-600/20');
      btn.classList.add('text-slate-600', 'hover:bg-teal-50', 'hover:text-teal-700');
    }
  });

  document.querySelectorAll('.admin-tab-content').forEach(section => {
    section.classList.add('hidden');
  });

  const activeContent = document.getElementById(`tab-${tabId}`);
  if (activeContent) {
    activeContent.classList.remove('hidden');
  }

  const breadcrumbEl = document.getElementById('admin-breadcrumb-title');
  if (breadcrumbEl) {
    const titles = {
      overview: 'Ringkasan Dashboard',
      profile: 'Manajemen Profil Sekolah & Sambutan',
      articles: 'Manajemen Berita & Pengumuman',
      gallery: 'Manajemen Galeri & Kegiatan',
      teachers: 'Manajemen Guru & Tenaga Pendidik',
      ppdb: 'Data PPDB Online & Verifikasi',
      // <!-- EDIT/ADD FRONT END 3 -->
      'payment-settings': 'Pengaturan Rekening & Rincian Biaya PPDB',
      // <!-- END EDIT/ADD FRONT END 3 -->
    };
    breadcrumbEl.textContent = titles[tabId] || 'Dashboard';
  }

  const sidebar = document.getElementById('admin-sidebar');
  if (sidebar && !sidebar.classList.contains('-translate-x-full')) {
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  }

  renderTabContent(tabId);
}

function renderTabContent(tabId) {
  updateHeaderInfo();
  switch (tabId) {
    case 'overview':
      renderOverviewTab();
      break;
    case 'profile':
      renderProfileTab();
      break;
    case 'articles':
      renderArticlesTab();
      break;
    case 'gallery':
      renderGalleryTab();
      break;
    case 'teachers':
      renderTeachersTab();
      break;
    case 'ppdb':
      renderPPDBTab();
      break;
    // <!-- EDIT/ADD FRONT END 3 -->
    case 'payment-settings':
      renderPaymentSettingsTab();
      break;
    // <!-- END EDIT/ADD FRONT END 3 -->

  }
}

function refreshCurrentView() {
  renderTabContent(AdminState.currentTab);
}

function setupNavigationEvents() {
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = btn.getAttribute('data-tab');
      if (tab) switchTab(tab);
    });
  });

  const toggleBtn = document.getElementById('mobile-sidebar-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleSidebar);
  }

  const backdrop = document.getElementById('sidebar-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', toggleSidebar);
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar && backdrop) {
    sidebar.classList.toggle('-translate-x-full');
    backdrop.classList.toggle('hidden');
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const colors = {
    success: 'bg-teal-700 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-sky-600 text-white',
    warning: 'bg-teal-700 text-white'
  };

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    info: 'fa-circle-info',
    warning: 'fa-triangle-exclamation'
  };

  toast.className = `flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl ${colors[type] || colors.success} text-sm font-semibold transform transition duration-300 translate-y-4 opacity-0 z-50`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.success} text-lg"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function setupImageUploadHelpers() {
  document.addEventListener('change', (e) => {
    if (e.target && e.target.classList.contains('img-file-input')) {
      const file = e.target.files[0];
      const previewId = e.target.getAttribute('data-preview-id');
      const hiddenInputId = e.target.getAttribute('data-hidden-input-id');

      if (file) {
        if (file.size > 2 * 1024 * 1024) {
          showToast('Ukuran berkas maksimal 2MB untuk kenyamanan penyimpanan lokal.', 'warning');
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxW = 800;
            const scale = img.width > maxW ? (maxW / img.width) : 1;
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressedUrl = canvas.toDataURL('image/jpeg', 0.72);
            if (previewId) {
              const previewEl = document.getElementById(previewId);
              if (previewEl) previewEl.src = compressedUrl;
            }
            if (hiddenInputId) {
              const hiddenEl = document.getElementById(hiddenInputId);
              if (hiddenEl) hiddenEl.value = compressedUrl;
            }
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target && e.target.classList.contains('img-url-input')) {
      const previewId = e.target.getAttribute('data-preview-id');
      const hiddenInputId = e.target.getAttribute('data-hidden-input-id');
      const url = e.target.value.trim();

      if (previewId && url) {
        const previewEl = document.getElementById(previewId);
        if (previewEl) previewEl.src = url;
      }
      if (hiddenInputId) {
        const hiddenEl = document.getElementById(hiddenInputId);
        if (hiddenEl) hiddenEl.value = url;
      }
    }
  });
}

// =========================================================================
// 1. DASHBOARD OVERVIEW TAB
// =========================================================================
function renderOverviewTab() {
  const stats = KindergartenDB.getStats();
  const ppdbList = KindergartenDB.getPPDB();
  const articles = KindergartenDB.getArticles();
  const profile = KindergartenDB.getProfile();

  document.getElementById('overview-total-students').textContent = stats.totalStudents;
  document.getElementById('overview-pending-students').textContent = `${stats.pendingStudents} Menunggu`;
  document.getElementById('overview-total-gallery').textContent = stats.totalGallery;
  document.getElementById('overview-total-articles').textContent = stats.totalArticles;


  const welcomeEl = document.getElementById('overview-welcome-name');
  if (welcomeEl) welcomeEl.textContent = profile.name;

  const recentPPDBBody = document.getElementById('overview-recent-ppdb-body');
  if (recentPPDBBody) {
    if (!ppdbList.length) {
      recentPPDBBody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400 text-sm">Belum ada data calon siswa terdaftar.</td></tr>`;
    } else {
      recentPPDBBody.innerHTML = ppdbList.slice(0, 4).map(item => `
        <tr class="border-b border-slate-100 hover:bg-slate-50 transition">
          <td class="py-3 px-4 font-semibold text-slate-800 text-sm">
            ${item.childName}
            <span class="block text-xs font-normal text-slate-400">${item.id}</span>
          </td>
          <td class="py-3 px-4 text-xs font-medium text-slate-600">${item.programClass}</td>
          <td class="py-3 px-4 text-xs text-slate-600">${item.parentName} (${item.parentPhone})</td>
          <td class="py-3 px-4">
            ${getPPDBStatusBadge(item.status)}
          </td>
          <td class="py-3 px-4 text-right">
            <button onclick="openPPDBDetailModal('${item.id}')" class="px-3 py-1 bg-teal-50 text-teal-700 hover:bg-teal-100 rounded-lg text-xs font-bold transition">
              Detail
            </button>
          </td>
        </tr>
      `).join('');
    }
  }

  const recentArticlesContainer = document.getElementById('overview-recent-articles');
  if (recentArticlesContainer) {
    if (!articles.length) {
      recentArticlesContainer.innerHTML = `<p class="text-slate-400 text-xs py-4 text-center">Belum ada berita dibuat.</p>`;
    } else {
      recentArticlesContainer.innerHTML = articles.slice(0, 3).map(art => `
        <div class="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition">
          <img src="${art.thumbnail || 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=200&q=80'}" class="w-12 h-12 rounded-xl object-cover">
          <div class="flex-1 min-w-0">
            <h5 class="text-xs font-bold text-slate-800 truncate">${art.title}</h5>
            <p class="text-[11px] text-slate-400">${art.category} • ${art.date}</p>
          </div>
          <button onclick="editArticle('${art.id}')" class="text-xs text-teal-700 hover:underline font-bold shrink-0">Edit</button>
        </div>
      `).join('');
    }
  }
}

// =========================================================================
// 2. MANAJEMEN PROFIL SEKOLAH TAB
// =========================================================================
function renderProfileTab() {
  const profile = KindergartenDB.getProfile();

  setInputValue('profile-name', profile.name);
  setInputValue('profile-tagline', profile.tagline);
  setInputValue('profile-subtagline', profile.subtagline);
  setInputValue('profile-npsn', profile.npsn);
  setInputValue('profile-accreditation', profile.accreditation);
  setInputValue('profile-foundedYear', profile.foundedYear);

  setInputValue('profile-principalName', profile.principalName);
  setInputValue('profile-principalTitle', profile.principalTitle);
  setInputValue('profile-principalSpeech', profile.principalSpeech);
  setInputValue('profile-principalPhoto-url', profile.principalPhoto);
  setInputValue('profile-principalPhoto-hidden', profile.principalPhoto);
  const speechPreview = document.getElementById('profile-principalPhoto-preview');
  if (speechPreview && profile.principalPhoto) {
    speechPreview.src = profile.principalPhoto;
  }

  setInputValue('profile-vision', profile.vision);
  setInputValue('profile-history', profile.history);
  renderMissionsList(profile.missions || []);

  setInputValue('profile-phone', profile.phone);
  setInputValue('profile-whatsapp', profile.whatsapp);
  setInputValue('profile-email', profile.email);
  setInputValue('profile-address', profile.address);
  setInputValue('profile-operatingHours', profile.operatingHours);
  setInputValue('profile-mapsEmbedUrl', profile.mapsEmbedUrl);

  setInputValue('profile-instagram', profile.socials?.instagram || '');
  setInputValue('profile-facebook', profile.socials?.facebook || '');
  setInputValue('profile-youtube', profile.socials?.youtube || '');
}

function renderMissionsList(missions) {
  const container = document.getElementById('profile-missions-container');
  if (!container) return;

  container.innerHTML = missions.map((m, idx) => `
    <div class="flex items-center gap-2 mission-item-row">
      <span class="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
        ${idx + 1}
      </span>
      <input type="text" value="${m.replace(/"/g, '&quot;')}" class="mission-input-field flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-600 focus:outline-none" placeholder="Tulis butir misi sekolah...">
      <button type="button" onclick="removeMissionRow(this)" class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition shrink-0" title="Hapus Butir Misi">
        <i class="fa-solid fa-trash-can text-sm"></i>
      </button>
    </div>
  `).join('');
}

function addMissionRow() {
  const container = document.getElementById('profile-missions-container');
  if (!container) return;
  const count = container.querySelectorAll('.mission-item-row').length + 1;

  const div = document.createElement('div');
  div.className = 'flex items-center gap-2 mission-item-row';
  div.innerHTML = `
    <span class="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
      ${count}
    </span>
    <input type="text" value="" class="mission-input-field flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-600 focus:outline-none" placeholder="Tulis butir misi sekolah baru...">
    <button type="button" onclick="removeMissionRow(this)" class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition shrink-0">
      <i class="fa-solid fa-trash-can text-sm"></i>
    </button>
  `;
  container.appendChild(div);
}

function removeMissionRow(button) {
  const row = button.closest('.mission-item-row');
  if (row) {
    row.remove();
    document.querySelectorAll('#profile-missions-container .mission-item-row').forEach((r, idx) => {
      const numSpan = r.querySelector('span');
      if (numSpan) numSpan.textContent = idx + 1;
    });
  }
}

function handleSaveSchoolProfile(e) {
  if (e) e.preventDefault();

  const missionInputs = document.querySelectorAll('.mission-input-field');
  const missions = Array.from(missionInputs)
    .map(input => input.value.trim())
    .filter(val => val.length > 0);

  const updatedProfile = {
    name: getInputValue('profile-name'),
    tagline: getInputValue('profile-tagline'),
    subtagline: getInputValue('profile-subtagline'),
    npsn: getInputValue('profile-npsn'),
    accreditation: getInputValue('profile-accreditation'),
    foundedYear: getInputValue('profile-foundedYear'),

    principalName: getInputValue('profile-principalName'),
    principalTitle: getInputValue('profile-principalTitle'),
    principalSpeech: getInputValue('profile-principalSpeech'),
    principalPhoto: getInputValue('profile-principalPhoto-hidden') || getInputValue('profile-principalPhoto-url'),

    vision: getInputValue('profile-vision'),
    missions: missions,
    history: getInputValue('profile-history'),

    phone: getInputValue('profile-phone'),
    whatsapp: getInputValue('profile-whatsapp'),
    email: getInputValue('profile-email'),
    address: getInputValue('profile-address'),
    operatingHours: getInputValue('profile-operatingHours'),
    mapsEmbedUrl: getInputValue('profile-mapsEmbedUrl'),

    socials: {
      instagram: getInputValue('profile-instagram'),
      facebook: getInputValue('profile-facebook'),
      youtube: getInputValue('profile-youtube')
    }
  };

  KindergartenDB.updateProfile(updatedProfile);
  showToast('Profil sekolah dan sambutan berhasil diperbarui!', 'success');
  updateHeaderInfo();
}

// =========================================================================
// 3. MANAJEMEN BERITA & PENGUMUMAN (CRUD)
// =========================================================================
function renderArticlesTab() {
  const articles = KindergartenDB.getArticles();
  const search = (document.getElementById('article-search-input')?.value || '').toLowerCase();
  const categoryFilter = document.getElementById('article-filter-category')?.value || 'all';
  const statusFilter = document.getElementById('article-filter-status')?.value || 'all';

  const filtered = articles.filter(art => {
    const matchesSearch = !search || 
      art.title.toLowerCase().includes(search) || 
      (art.excerpt || '').toLowerCase().includes(search) ||
      (art.author || '').toLowerCase().includes(search);
    const matchesCat = categoryFilter === 'all' || art.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || art.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const tbody = document.getElementById('articles-table-body');
  if (!tbody) return;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-12 text-center text-slate-400 text-sm">Tidak ada artikel atau pengumuman yang cocok dengan pencarian.</td></tr>`;
    return;
  }
/**PERLU EDIT FRONT END 3 */
  tbody.innerHTML = filtered.map(item => `
    <tr class="border-b border-slate-100 hover:bg-slate-50 transition">
      <td class="py-3 px-4">
        <div class="w-16 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
          <img src="${item.thumbnail || 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=200&q=80'}" class="w-full h-full object-cover">
        </div>
      </td>
      <td class="py-3 px-4">
        <h4 class="font-bold text-slate-800 text-sm line-clamp-1">${item.title}</h4>
        <p class="text-xs text-slate-400 line-clamp-1 mt-0.5">${item.excerpt || item.content.substring(0, 60)}</p>
      </td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${getCategoryBadgeColor(item.category)}">
          ${item.category}
        </span>
      </td>
      <td class="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
        ${item.date}<br><span class="text-slate-400 font-normal">Oleh ${item.author || 'Admin'}</span>
      </td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${item.status === 'published' ? 'bg-teal-100 text-teal-700' : 'bg-slate-200 text-slate-700'}">
          ${item.status === 'published' ? 'Published' : 'Draft'}
        </span>
      </td>
      <td class="py-3 px-4 text-right whitespace-nowrap">
        <div class="flex items-center justify-end gap-1.5">
          <button onclick="editArticle('${item.id}')" class="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 flex items-center justify-center transition" title="Edit Berita">
            <i class="fa-solid fa-pen-to-square text-xs"></i>
          </button>
          <button onclick="confirmDeleteArticle('${item.id}', '${item.title.replace(/'/g, "\\'")}')" class="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition" title="Hapus Berita">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openArticleModal(articleId = null) {
  const modal = document.getElementById('article-modal');
  const titleEl = document.getElementById('article-modal-header-title');
  const form = document.getElementById('article-form');
  if (!modal || !form) return;

  form.reset();

  if (articleId) {
    const art = KindergartenDB.getArticleById(articleId);
    if (art) {
      titleEl.textContent = 'Edit Berita / Pengumuman';
      setInputValue('article-id', art.id);
      setInputValue('article-title', art.title);
      setInputValue('article-category', art.category);
      setInputValue('article-date', art.date);
      setInputValue('article-author', art.author || 'Admin Sekolah');
      setInputValue('article-status', art.status || 'published');
      setInputValue('article-thumbnail-url', art.thumbnail || '');
      setInputValue('article-thumbnail-hidden', art.thumbnail || '');
      setInputValue('article-excerpt', art.excerpt || '');
      setInputValue('article-content', art.content || '');

      const preview = document.getElementById('article-thumbnail-preview');
      if (preview) preview.src = art.thumbnail || 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=400&q=80';
    }
  } else {
    titleEl.textContent = 'Tambah Berita / Pengumuman Baru';
    setInputValue('article-id', '');
    setInputValue('article-date', new Date().toISOString().split('T')[0]);
    // <!-- EDIT/ADD FRONT END 3 -->
    setInputValue('article-author', "Admin BA 'Aisyiyah Pacitan");
    // <!-- END EDIT/ADD FRONT END 3 -->
    setInputValue('article-thumbnail-hidden', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80');
    setInputValue('article-thumbnail-url', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80');
    
    const preview = document.getElementById('article-thumbnail-preview');
    if (preview) preview.src = 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80';
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeArticleModal() {
  const modal = document.getElementById('article-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSaveArticle(e) {
  e.preventDefault();
  const id = getInputValue('article-id');
  const articleData = {
    id: id || undefined,
    title: getInputValue('article-title'),
    category: getInputValue('article-category'),
    date: getInputValue('article-date'),
    author: getInputValue('article-author'),
    status: getInputValue('article-status'),
    thumbnail: getInputValue('article-thumbnail-hidden') || getInputValue('article-thumbnail-url'),
    excerpt: getInputValue('article-excerpt'),
    content: getInputValue('article-content')
  };

  // INFO FROM FRONT END 3: Simpan ke localStorage lalu kirim satuan ke admin_pengumuman.gs
  // Flag __BA_SKIP_ADMIN_PUSH__ mencegah db.js mengirim ulang seluruh database via admin_push.
  window.__BA_SKIP_ADMIN_PUSH__ = true;
  const savedArt = KindergartenDB.saveArticle(articleData);
  closeArticleModal();
  renderArticlesTab();

  if (typeof window.saveArticleToCloud === 'function') {
    window.saveArticleToCloud(savedArt)
      .then((res) => {
        if (res && res.localFallback) {
          showToast(id ? 'Berita diperbarui di mode lokal (server cloud tidak aktif).' : 'Pengumuman disimpan di mode lokal (server cloud tidak aktif).', 'success');
        } else if (res && res.ok) {
          showToast(id ? 'Berita berhasil diperbarui ke server!' : 'Pengumuman baru dipublikasikan ke server!', 'success');
        } else {
          showToast((res && res.error) ? res.error : 'Tersimpan lokal, gagal kirim ke server.', 'warning');
        }
      })
      .catch(() => {
        showToast('Tersimpan lokal, gagal terhubung ke server.', 'warning');
      });
  } else {
    showToast(id ? 'Berita berhasil diperbarui!' : 'Berita baru berhasil ditambahkan!', 'success');
  }
}

function editArticle(id) {
  openArticleModal(id);
}

function confirmDeleteArticle(id, title) {
  if (confirm(`Apakah Anda yakin ingin menghapus berita:\n"${title}"?`)) {
    // INFO FROM FRONT END 3: Hapus di localStorage lalu kirim action: 'delete_article' ke admin_pengumuman.gs
    window.__BA_SKIP_ADMIN_PUSH__ = true;
    KindergartenDB.deleteArticle(id);
    renderArticlesTab();

    if (typeof window.deleteArticleFromCloud === 'function') {
      window.deleteArticleFromCloud(id)
        .then((res) => {
          if (res && res.localFallback) {
            showToast('Berita dihapus di mode lokal (server cloud tidak aktif).', 'info');
          } else if (res && res.ok) {
            showToast('Berita berhasil dihapus dari server.', 'info');
          } else {
            showToast((res && res.error) ? res.error : 'Terhapus lokal, gagal sinkron hapus ke server.', 'warning');
          }
        })
        .catch(() => {
          showToast('Terhapus lokal, gagal terhubung ke server.', 'warning');
        });
    } else {
      showToast('Berita berhasil dihapus.', 'info');
    }
  }
}
// ------------------------------------------------------------------------------
// =========================================================================
// 4. MANAJEMEN GALERI & KEGIATAN (CRUD)
// =========================================================================
function renderGalleryTab() {
  const gallery = KindergartenDB.getGallery();
  const search = (document.getElementById('gallery-search-input')?.value || '').toLowerCase();
  const catFilter = document.getElementById('gallery-filter-category')?.value || 'all';

  const filtered = gallery.filter(item => {
    const matchesSearch = !search || 
      item.title.toLowerCase().includes(search) || 
      (item.description || '').toLowerCase().includes(search);
    const matchesCat = catFilter === 'all' || item.category === catFilter;
    return matchesSearch && matchesCat;
  });

  const grid = document.getElementById('gallery-cards-grid');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-400 text-sm">Belum ada foto kegiatan di album ini.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group">
      <div class="h-48 overflow-hidden relative bg-slate-100">
        <img src="${item.imageUrl}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-white/90 backdrop-blur-md text-slate-800 shadow-sm">
          ${item.category}
        </span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div class="text-[11px] text-slate-400 mb-1 flex items-center gap-1.5">
            <i class="fa-regular fa-calendar"></i>
            <span>${item.date}</span>
          </div>
          <h4 class="font-heading font-bold text-slate-800 text-base line-clamp-1 mb-1">${item.title}</h4>
          <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">${item.description || '-'}</p>
        </div>
        <div class="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
          <button onclick="previewGalleryImage('${item.imageUrl}', '${item.title.replace(/'/g, "\\'")}')" class="text-xs text-slate-500 hover:text-teal-700 font-bold flex items-center gap-1">
            <i class="fa-solid fa-expand text-[10px]"></i> Zoom
          </button>
          <div class="flex items-center gap-1.5">
            <button onclick="editGallery('${item.id}')" class="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 flex items-center justify-center transition" title="Edit">
              <i class="fa-solid fa-pen-to-square text-xs"></i>
            </button>
            <button onclick="confirmDeleteGallery('${item.id}', '${item.title.replace(/'/g, "\\'")}')" class="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition" title="Hapus">
              <i class="fa-solid fa-trash-can text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

function openGalleryModal(galleryId = null) {
  const modal = document.getElementById('gallery-modal');
  const titleEl = document.getElementById('gallery-modal-header-title');
  const form = document.getElementById('gallery-form');
  if (!modal || !form) return;

  form.reset();

  if (galleryId) {
    const item = KindergartenDB.getGalleryById(galleryId);
    if (item) {
      titleEl.textContent = 'Edit Foto / Dokumentasi';
      setInputValue('gallery-id', item.id);
      setInputValue('gallery-title', item.title);
      setInputValue('gallery-category', item.category);
      setInputValue('gallery-date', item.date);
      setInputValue('gallery-image-url', item.imageUrl);
      setInputValue('gallery-image-hidden', item.imageUrl);
      setInputValue('gallery-desc', item.description || '');

      const preview = document.getElementById('gallery-image-preview');
      if (preview) preview.src = item.imageUrl;
    }
  } else {
    titleEl.textContent = 'Unggah Foto Dokumentasi Baru';
    setInputValue('gallery-id', '');
    setInputValue('gallery-date', new Date().toISOString().split('T')[0]);
    setInputValue('gallery-image-hidden', 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=800&q=80');
    setInputValue('gallery-image-url', 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=800&q=80');
    
    const preview = document.getElementById('gallery-image-preview');
    if (preview) preview.src = 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=800&q=80';
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeGalleryModal() {
  const modal = document.getElementById('gallery-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSaveGallery(e) {
  e.preventDefault();
  const id = getInputValue('gallery-id');
  const data = {
    id: id || undefined,
    title: getInputValue('gallery-title'),
    category: getInputValue('gallery-category'),
    date: getInputValue('gallery-date'),
    imageUrl: getInputValue('gallery-image-hidden') || getInputValue('gallery-image-url'),
    description: getInputValue('gallery-desc')
  };

  KindergartenDB.saveGallery(data);
  closeGalleryModal();
  showToast(id ? 'Foto galeri berhasil diperbarui!' : 'Foto baru berhasil ditambahkan!', 'success');
  renderGalleryTab();
}

function editGallery(id) {
  openGalleryModal(id);
}

function confirmDeleteGallery(id, title) {
  if (confirm(`Apakah Anda yakin ingin menghapus foto kegiatan:\n"${title}"?`)) {
    KindergartenDB.deleteGallery(id);
    showToast('Foto kegiatan berhasil dihapus.', 'info');
    renderGalleryTab();
  }
}

function previewGalleryImage(url, title) {
  const modal = document.getElementById('image-lightbox-modal');
  const img = document.getElementById('lightbox-img');
  const t = document.getElementById('lightbox-title');
  if (modal && img) {
    img.src = url;
    if (t) t.textContent = title;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeLightbox() {
  const modal = document.getElementById('image-lightbox-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// =========================================================================
// 5. MANAJEMEN GURU & STAFF (CRUD)
// =========================================================================
function renderTeachersTab() {
  const teachers = KindergartenDB.getTeachers();
  const search = (document.getElementById('teacher-search-input')?.value || '').toLowerCase();

  const filtered = teachers.filter(tch => {
    return !search || 
      tch.name.toLowerCase().includes(search) || 
      tch.role.toLowerCase().includes(search) ||
      (tch.education || '').toLowerCase().includes(search);
  });

  const grid = document.getElementById('teachers-cards-grid');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-400 text-sm">Belum ada profil guru atau staff.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(tch => `
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition text-center flex flex-col justify-between">
      <div>
        <div class="relative w-28 h-28 mx-auto rounded-full overflow-hidden border-4 border-teal-300 shadow-md mb-4 bg-slate-100">
          <img src="${tch.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'}" class="w-full h-full object-cover">
          <span class="absolute bottom-1 right-1 w-4 h-4 rounded-full ${tch.status === 'Aktif' ? 'bg-teal-600' : 'bg-slate-400'} border-2 border-white"></span>
        </div>
        <h4 class="font-heading font-bold text-slate-800 text-lg mb-1">${tch.name}</h4>
        <p class="text-xs font-bold text-teal-700 uppercase tracking-wide mb-2">${tch.role}</p>
        <p class="text-xs text-slate-500 mb-3 bg-slate-50 py-1 px-3 rounded-full inline-block">
          🎓 ${tch.education || '-'}
        </p>
        <p class="text-xs text-slate-600 italic bg-teal-50/40 p-3 rounded-2xl border border-teal-100/40 line-clamp-2">
          "${tch.quote || 'Mendidik tunas bangsa dengan penuh kasih.'}"
        </p>
      </div>

      <div class="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
        <span class="text-xs font-semibold ${tch.status === 'Aktif' ? 'text-teal-700' : 'text-slate-400'}">
          ● ${tch.status || 'Aktif'}
        </span>
        <div class="flex items-center gap-1.5">
          <button onclick="editTeacher('${tch.id}')" class="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 flex items-center justify-center transition" title="Edit Profil">
            <i class="fa-solid fa-pen-to-square text-xs"></i>
          </button>
          <button onclick="confirmDeleteTeacher('${tch.id}', '${tch.name.replace(/'/g, "\\'")}')" class="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition" title="Hapus Profil">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function openTeacherModal(teacherId = null) {
  const modal = document.getElementById('teacher-modal');
  const titleEl = document.getElementById('teacher-modal-header-title');
  const form = document.getElementById('teacher-form');
  if (!modal || !form) return;

  form.reset();

  if (teacherId) {
    const tch = KindergartenDB.getTeacherById(teacherId);
    if (tch) {
      titleEl.textContent = 'Edit Profil Pendidik / Staff';
      setInputValue('teacher-id', tch.id);
      setInputValue('teacher-name', tch.name);
      setInputValue('teacher-role', tch.role);
      setInputValue('teacher-education', tch.education || '');
      setInputValue('teacher-experience', tch.experience || '');
      setInputValue('teacher-phone', tch.phone || '');
      setInputValue('teacher-status', tch.status || 'Aktif');
      setInputValue('teacher-quote', tch.quote || '');
      setInputValue('teacher-photo-url', tch.photoUrl || '');
      setInputValue('teacher-photo-hidden', tch.photoUrl || '');

      const preview = document.getElementById('teacher-photo-preview');
      if (preview) preview.src = tch.photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';
    }
  } else {
    titleEl.textContent = 'Tambah Guru / Staff Baru';
    setInputValue('teacher-id', '');
    setInputValue('teacher-status', 'Aktif');
    setInputValue('teacher-photo-hidden', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80');
    setInputValue('teacher-photo-url', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80');
    
    const preview = document.getElementById('teacher-photo-preview');
    if (preview) preview.src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeTeacherModal() {
  const modal = document.getElementById('teacher-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSaveTeacher(e) {
  e.preventDefault();
  const id = getInputValue('teacher-id');
  const teacherData = {
    id: id || undefined,
    name: getInputValue('teacher-name'),
    role: getInputValue('teacher-role'),
    education: getInputValue('teacher-education'),
    experience: getInputValue('teacher-experience'),
    phone: getInputValue('teacher-phone'),
    status: getInputValue('teacher-status'),
    quote: getInputValue('teacher-quote'),
    photoUrl: getInputValue('teacher-photo-hidden') || getInputValue('teacher-photo-url')
  };

  KindergartenDB.saveTeacher(teacherData);
  closeTeacherModal();
  showToast(id ? 'Profil guru berhasil diperbarui!' : 'Guru baru berhasil ditambahkan!', 'success');
  renderTeachersTab();
}

function editTeacher(id) {
  openTeacherModal(id);
}

function confirmDeleteTeacher(id, name) {
  if (confirm(`Apakah Anda yakin ingin menghapus data guru:\n"${name}"?`)) {
    KindergartenDB.deleteTeacher(id);
    showToast('Data guru berhasil dihapus.', 'info');
    renderTeachersTab();
  }
}

// =========================================================================
// 6. DATA PPDB ONLINE (TABEL, VERIFIKASI, EKSPOR CSV)
// =========================================================================
function renderPPDBTab() {
  const ppdbList = KindergartenDB.getPPDB();
  const search = (document.getElementById('ppdb-search-input')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('ppdb-filter-status')?.value || 'all';
  const programFilter = document.getElementById('ppdb-filter-program')?.value || 'all';

  const filtered = ppdbList.filter(item => {
    const matchesSearch = !search ||
      item.childName.toLowerCase().includes(search) ||
      item.id.toLowerCase().includes(search) ||
      item.parentName.toLowerCase().includes(search) ||
      (item.parentPhone || '').includes(search);
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesProg = programFilter === 'all' || item.programClass === programFilter;
    return matchesSearch && matchesStatus && matchesProg;
  });

  const countEl = document.getElementById('ppdb-filtered-count');
  if (countEl) countEl.textContent = `${filtered.length} dari ${ppdbList.length} Calon Siswa`;

  const tbody = document.getElementById('ppdb-table-body');
  if (!tbody) return;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-12 text-center text-slate-400 text-sm">Tidak ada pendaftar yang cocok dengan filter atau kata kunci.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(item => `
    <tr class="border-b border-slate-100 hover:bg-slate-50 transition">
      <td class="py-3 px-4 font-mono text-xs font-bold text-teal-700 whitespace-nowrap">
        ${item.id}
      </td>
      <td class="py-3 px-4">
        <h5 class="font-bold text-slate-800 text-sm">${item.childName}</h5>
        <p class="text-xs text-slate-400">Panggilan: ${item.nickname || '-'} (${item.gender || '-'})</p>
      </td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 whitespace-nowrap">
          ${item.programClass}
        </span>
      </td>
      <td class="py-3 px-4 text-xs text-slate-600">
        <p class="font-semibold text-slate-800">${item.parentName}</p>
        <a href="https://wa.me/${(item.parentPhone || '').replace(/[^0-9]/g, '')}" target="_blank" class="text-teal-700 hover:underline flex items-center gap-1 font-mono mt-0.5">
          <i class="fa-brands fa-whatsapp"></i> ${item.parentPhone}
        </a>
      </td>
      <td class="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
        ${item.registerDate}
      </td>
      <td class="py-3 px-4">
        ${getPPDBStatusBadge(item.status)}
      </td>
      <td class="py-3 px-4 text-right whitespace-nowrap">
        <div class="flex items-center justify-end gap-1.5">
          <button onclick="openPPDBDetailModal('${item.id}')" class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition flex items-center gap-1">
            <i class="fa-solid fa-clipboard-check"></i> Verifikasi
          </button>
          <button onclick="confirmDeletePPDB('${item.id}', '${item.childName.replace(/'/g, "\\'")}')" class="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center transition" title="Hapus Data">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// <!-- EDIT/ADD FRONT END 3 -->
function getPPDBStatusBadge(status) {
  switch (status) {
    case 'DP Terverifikasi':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-sky-100 text-sky-800"><i class="fa-solid fa-money-check-dollar text-[10px]"></i> DP Terverifikasi</span>`;
    case 'Menunggu Verifikasi Pelunasan':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800"><i class="fa-solid fa-hourglass-half text-[10px]"></i> Cek Pelunasan</span>`;
    case 'Lunas & Diterima':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-teal-100 text-teal-800"><i class="fa-solid fa-circle-check text-[10px]"></i> Lunas & Diterima</span>`;
    case 'Diterima':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-teal-100 text-teal-800"><i class="fa-solid fa-circle-check text-[10px]"></i> Diterima</span>`;
    case 'Cadangan':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800"><i class="fa-solid fa-clock text-[10px]"></i> Cadangan</span>`;
    case 'Ditolak':
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800"><i class="fa-solid fa-circle-xmark text-[10px]"></i> Ditolak</span>`;
    default:
      return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#fff3ec] text-[#e86024]"><i class="fa-solid fa-spinner text-[10px]"></i> Menunggu</span>`;
  }
}

// Modal Detail PPDB & Verifikasi Status
function openPPDBDetailModal(id) {
  const item = KindergartenDB.getPPDBById(id);
  if (!item) return;

  const modal = document.getElementById('ppdb-detail-modal');
  if (!modal) return;

  document.getElementById('ppdb-detail-regid').textContent = item.id;
  document.getElementById('ppdb-detail-childname').textContent = item.childName;
  document.getElementById('ppdb-detail-nickname').textContent = item.nickname || '-';
  document.getElementById('ppdb-detail-gender').textContent = item.gender || '-';
  document.getElementById('ppdb-detail-ttl').textContent = `${item.birthPlace || '-'}, ${item.birthDate || '-'}`;
  document.getElementById('ppdb-detail-program').textContent = item.programClass;
  document.getElementById('ppdb-detail-regdate').textContent = item.registerDate;
  document.getElementById('ppdb-detail-parentname').textContent = item.parentName;
  document.getElementById('ppdb-detail-parentjob').textContent = item.parentJob || '-';
  document.getElementById('ppdb-detail-phone').textContent = item.parentPhone;
  document.getElementById('ppdb-detail-address').textContent = item.address || '-';

  const nikEl = document.getElementById('ppdb-detail-nik');
  if (nikEl) nikEl.textContent = item.childNik || '-';

  // WhatsApp quick button
  const waBtn = document.getElementById('ppdb-detail-wa-btn');
  if (waBtn) {
    const cleanPhone = (item.parentPhone || '').replace(/[^0-9]/g, '');
    waBtn.href = `https://wa.me/${cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone}?text=Assalamu'alaikum%20Bapak%2FIbu%20${encodeURIComponent(item.parentName)},%20kami%20dari%20Panitia%20PPDB%20Bustanul%20Athfal%20'Aisyiyah%20Pacitan%20ingin%20mengonfirmasi%20pendaftaran%20Ananda%20${encodeURIComponent(item.childName)}`;
  }

  // Bukti Transfer Awal (DP / Lunas)
  const dpAmt = document.getElementById('ppdb-detail-dpamount');
  const dpSnd = document.getElementById('ppdb-detail-dpsender');
  const dpWrap = document.getElementById('ppdb-detail-dpwrap');
  const dpImg = document.getElementById('ppdb-detail-dpproof');
  const fState = document.getElementById('ppdb-detail-formstate');

  if (dpAmt) dpAmt.textContent = item.dpAmount || 'Belum diisi';
  if (dpSnd) dpSnd.textContent = item.dpSender || '-';
  if (fState) fState.textContent = item.formCompleted ? 'Biodata Lengkap ✓' : 'Tahap 1 (Transfer Awal)';
  if (dpWrap && dpImg) {
    if (item.dpProof) {
      dpImg.src = item.dpProof;
      dpWrap.classList.remove('hidden');
    } else {
      dpWrap.classList.add('hidden');
    }
  }

  // Bukti Transfer Pelunasan (jika ada)
  const pelBox = document.getElementById('ppdb-detail-pelunasanbox');
  const pelAmt = document.getElementById('ppdb-detail-pelunasanamount');
  const pelSnd = document.getElementById('ppdb-detail-pelunasansender');
  const pelImg = document.getElementById('ppdb-detail-pelunasanproof');
  if (pelBox) {
    if (item.pelunasanProof || item.pelunasanAmount) {
      pelBox.classList.remove('hidden');
      if (pelAmt) pelAmt.textContent = item.pelunasanAmount || '-';
      if (pelSnd) pelSnd.textContent = item.pelunasanSender || '-';
      if (pelImg && item.pelunasanProof) pelImg.src = item.pelunasanProof;
    } else {
      pelBox.classList.add('hidden');
    }
  }

  setInputValue('ppdb-verify-id', item.id);
  setInputValue('ppdb-verify-status', item.status);
  setInputValue('ppdb-verify-notes', item.notes || '');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
// <!-- END EDIT/ADD FRONT END 3 -->

function closePPDBDetailModal() {
  const modal = document.getElementById('ppdb-detail-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSavePPDBStatus(e) {
  e.preventDefault();
  const id = getInputValue('ppdb-verify-id');
  const status = getInputValue('ppdb-verify-status');
  const notes = getInputValue('ppdb-verify-notes');

  KindergartenDB.updatePPDBStatus(id, status, notes);
  closePPDBDetailModal();
  showToast(`Status pendaftaran ${id} berhasil diubah menjadi "${status}"!`, 'success');
  renderPPDBTab();
  updateHeaderInfo();
}

function confirmDeletePPDB(id, childName) {
  if (confirm(`Apakah Anda yakin ingin menghapus data calon siswa:\n"${childName}" (${id})?`)) {
    KindergartenDB.deletePPDB(id);
    showToast('Data pendaftaran berhasil dihapus.', 'info');
    renderPPDBTab();
    updateHeaderInfo();
  }
}

function exportPPDBData() {
  const csvData = KindergartenDB.exportPPDBToCSV();
  if (!csvData) {
    showToast('Belum ada data pendaftar untuk diekspor.', 'warning');
    return;
  }

  const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  // <!-- EDIT/ADD FRONT END 3 -->
  link.setAttribute('download', `DATA_PPDB_BA_AISYIYAH_PACITAN_${new Date().toISOString().split('T')[0]}.csv`);
  // <!-- END EDIT/ADD FRONT END 3 -->
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Data PPDB berhasil diekspor ke format CSV / Excel!', 'success');
}

function printPPDBData() {
  window.print();
}

// <!-- EDIT/ADD FRONT END 3 -->
// =========================================================================
// 7. PENGATURAN REKENING & RINCIAN BIAYA PPDB
// =========================================================================
const PAYMENT_PROGRAM_KEYS = [
  'Kelas Adaptasi (KB)',
  'Kelompok A (4-5 Tahun)',
  'Kelompok B (5-6 Tahun)'
];

const PAYMENT_ACCOUNT_DEFAULTS = {
  'pay-bankName': 'BANK SYARIAH INDONESIA (BSI)',
  'pay-accountNumber': '7297224586',
  'pay-accountHolder': 'Putri Mardika Mardayanti',
  'pay-bankName2': 'BANK RAKYAT INDONESIA (BRI)',
  'pay-accountNumber2': '006701006532536',
  'pay-accountHolder2': 'Putri Mardika Mardayanti',
  'pay-waAdmin': '6285648409001'
};

function ensurePaymentInputsFilled() {
  Object.keys(PAYMENT_ACCOUNT_DEFAULTS).forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.value.trim()) {
      el.value = PAYMENT_ACCOUNT_DEFAULTS[id];
    }
  });
}

function resetPaymentAccountDefaults() {
  Object.keys(PAYMENT_ACCOUNT_DEFAULTS).forEach((id) => {
    setInputValue(id, PAYMENT_ACCOUNT_DEFAULTS[id]);
  });
  showToast('Kolom rekening dikembalikan ke default Putri Mardika Mardayanti (BSI & BRI).', 'info');
}

document.addEventListener('blur', (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('pay-auto-default')) {
    const fallback = e.target.getAttribute('data-default') || PAYMENT_ACCOUNT_DEFAULTS[e.target.id] || '';
    if (!e.target.value.trim() && fallback) {
      e.target.value = fallback;
    }
  }
}, true);

function renderPaymentSettingsTab() {
  const ps = KindergartenDB.getPaymentSettings();
  const bankName = (ps.bankName || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-bankName'];
  const accountNumber = (ps.accountNumber || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-accountNumber'];
  const accountHolder = (ps.accountHolder || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-accountHolder'];
  const bankName2 = (ps.bankName2 || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-bankName2'];
  const accountNumber2 = (ps.accountNumber2 || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-accountNumber2'];
  const accountHolder2 = (ps.accountHolder2 || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-accountHolder2'];
  const waAdmin = (ps.waAdmin || '').trim() || PAYMENT_ACCOUNT_DEFAULTS['pay-waAdmin'];

  setInputValue('pay-bankName', bankName);
  setInputValue('pay-accountNumber', accountNumber);
  setInputValue('pay-accountHolder', accountHolder);
  setInputValue('pay-bankName2', bankName2);
  setInputValue('pay-accountNumber2', accountNumber2);
  setInputValue('pay-accountHolder2', accountHolder2);
  setInputValue('pay-waAdmin', waAdmin);
  ensurePaymentInputsFilled();

  if (
    ps.bankName !== bankName ||
    ps.accountNumber !== accountNumber ||
    ps.accountHolder !== accountHolder ||
    ps.bankName2 !== bankName2 ||
    ps.accountNumber2 !== accountNumber2 ||
    ps.accountHolder2 !== accountHolder2 ||
    ps.waAdmin !== waAdmin
  ) {
    KindergartenDB.updatePaymentSettings({
      bankName,
      accountNumber,
      accountHolder,
      bankName2,
      accountNumber2,
      accountHolder2,
      waAdmin
    });
  }

  const container = document.getElementById('payment-programs-container');
  if (!container) return;

  container.innerHTML = PAYMENT_PROGRAM_KEYS.map((progKey, pIdx) => {
    const cfg = (ps.programs && ps.programs[progKey]) || { minDp: 0, items: [] };
    const total = (cfg.items || []).reduce((sum, it) => sum + (Number(it.amount) || 0), 0);

    const rowsHtml = (cfg.items || []).map((it) => `
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pay-fee-row">
        <input type="text" value="${String(it.name || '').replace(/"/g, '&quot;')}" placeholder="Nama komponen biaya..." class="pay-item-name flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-600 focus:outline-none">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-slate-400">Rp</span>
          <input type="number" min="0" step="1000" value="${Number(it.amount) || 0}" oninput="recalcAdminProgramTotal(${pIdx})" class="pay-item-amount w-36 px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs font-bold focus:ring-2 focus:ring-teal-600 focus:outline-none">
          <button type="button" onclick="removePaymentFeeRow(this, ${pIdx})" class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center shrink-0" title="Hapus item">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>
      </div>
    `).join('');

    return `
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4" data-prog-block="${pIdx}" data-prog-key="${progKey}">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <span class="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-bold">JENJANG ${pIdx + 1}</span>
            <h4 class="font-bold text-slate-800 text-base mt-1">${progKey}</h4>
          </div>
          <div class="flex items-center gap-4 bg-white px-4 py-2.5 rounded-xl border border-slate-200">
            <div>
              <span class="block text-[10px] font-bold text-slate-400 uppercase">Total Harga Masuk</span>
              <strong id="admin-prog-total-${pIdx}" class="text-sm font-extrabold text-teal-700">Rp ${total.toLocaleString('id-ID')}</strong>
            </div>
          </div>
        </div>

        <div class="max-w-xs">
          <label class="block text-xs font-bold text-slate-700 mb-1">Minimal Uang Muka / DP (Rp)</label>
          <input type="number" min="0" step="5000" id="admin-prog-mindp-${pIdx}" value="${Number(cfg.minDp) || 0}" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-mono text-sm font-bold text-teal-700 focus:ring-2 focus:ring-teal-600 focus:outline-none">
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-xs font-bold text-slate-700">Rincian Komponen Biaya:</label>
            <button type="button" onclick="addPaymentFeeRow(${pIdx})" class="px-3 py-1 rounded-lg bg-teal-100 text-teal-800 hover:bg-teal-200 text-xs font-bold transition">
              + Tambah Komponen
            </button>
          </div>
          <div id="admin-prog-rows-${pIdx}" class="space-y-2">
            ${rowsHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function addPaymentFeeRow(pIdx) {
  const wrap = document.getElementById(`admin-prog-rows-${pIdx}`);
  if (!wrap) return;
  const div = document.createElement('div');
  div.className = 'flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pay-fee-row';
  div.innerHTML = `
    <input type="text" value="" placeholder="Nama komponen biaya baru..." class="pay-item-name flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-600 focus:outline-none">
    <div class="flex items-center gap-2">
      <span class="text-xs font-bold text-slate-400">Rp</span>
      <input type="number" min="0" step="1000" value="0" oninput="recalcAdminProgramTotal(${pIdx})" class="pay-item-amount w-36 px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs font-bold focus:ring-2 focus:ring-teal-600 focus:outline-none">
      <button type="button" onclick="removePaymentFeeRow(this, ${pIdx})" class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center shrink-0" title="Hapus item">
        <i class="fa-solid fa-trash-can text-xs"></i>
      </button>
    </div>
  `;
  wrap.appendChild(div);
}

function removePaymentFeeRow(btn, pIdx) {
  const row = btn.closest('.pay-fee-row');
  if (row) {
    row.remove();
    recalcAdminProgramTotal(pIdx);
  }
}

function recalcAdminProgramTotal(pIdx) {
  const wrap = document.getElementById(`admin-prog-rows-${pIdx}`);
  const totalEl = document.getElementById(`admin-prog-total-${pIdx}`);
  if (!wrap || !totalEl) return;
  const amounts = wrap.querySelectorAll('.pay-item-amount');
  const sum = Array.from(amounts).reduce((acc, inp) => acc + (Number(inp.value) || 0), 0);
  totalEl.textContent = `Rp ${sum.toLocaleString('id-ID')}`;
}

function handleSavePaymentSettings(e) {
  if (e) e.preventDefault();
  ensurePaymentInputsFilled();
  const programs = {};

  PAYMENT_PROGRAM_KEYS.forEach((progKey, pIdx) => {
    const minDp = Number(getInputValue(`admin-prog-mindp-${pIdx}`)) || 0;
    const wrap = document.getElementById(`admin-prog-rows-${pIdx}`);
    const rows = wrap ? wrap.querySelectorAll('.pay-fee-row') : [];
    const items = Array.from(rows).map(row => ({
      name: (row.querySelector('.pay-item-name')?.value || '').trim(),
      amount: Number(row.querySelector('.pay-item-amount')?.value) || 0
    })).filter(it => it.name.length > 0);

    programs[progKey] = { minDp, items };
  });

  const payloadPs = {
    bankName: getInputValue('pay-bankName').trim(),
    accountNumber: getInputValue('pay-accountNumber').trim(),
    accountHolder: getInputValue('pay-accountHolder').trim(),
    bankName2: getInputValue('pay-bankName2').trim(),
    accountNumber2: getInputValue('pay-accountNumber2').trim(),
    accountHolder2: getInputValue('pay-accountHolder2').trim(),
    waAdmin: getInputValue('pay-waAdmin').replace(/\D/g, ''),
    programs
  };

  // INFO FROM FRONT END 3: Simpan rekening & rincian tarif ke localStorage lalu kirim ke
  // Kode.gs -> admin_cust_biaya.gs (action: 'update_payment_settings') tanpa memicu admin_push penuh.
  window.__BA_SKIP_ADMIN_PUSH__ = true;
  KindergartenDB.updatePaymentSettings(payloadPs);

  if (typeof window.savePaymentSettingsToCloud === 'function') {
    window.savePaymentSettingsToCloud(payloadPs)
      .then((res) => {
        if (res && res.localFallback) {
          showToast('Pengaturan rekening & biaya tersimpan di mode lokal (server cloud tidak aktif).', 'success');
        } else if (res && res.ok) {
          showToast('Pengaturan rekening & biaya PPDB tersimpan ke server!', 'success');
        } else {
          showToast((res && res.error) ? res.error : 'Tersimpan lokal, gagal sinkron ke server.', 'warning');
        }
      })
      .catch(() => {
        showToast('Tersimpan lokal, koneksi server sedang bermasalah.', 'warning');
      });
  } else {
    showToast('Pengaturan rekening & rincian biaya PPDB berhasil disimpan!', 'success');
  }
}

// INFO FROM FRONT END 3: Kontrol Saklar Server PPDB Online (Kode.gs -> login_admin.gs)
// Jika Apps Script dihapus/offline (localFallback), tombol otomatis menampilkan status Mode Lokal.
let currentServerEnabledState = true;

function updateServerStatusButtonUI(enabled, isLocalFallback = false) {
  currentServerEnabledState = !!enabled;
  const btn = document.getElementById('server-status-toggle-btn');
  const dot = document.getElementById('server-status-dot');
  const lbl = document.getElementById('server-status-label');
  if (!btn || !dot || !lbl) return;

  if (isLocalFallback || window.__BA_LOCAL_FALLBACK__) {
    btn.className = 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition';
    dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-500';
    lbl.textContent = 'Mode Lokal';
    btn.title = 'Server Apps Script tidak aktif/terhapus. Semua data berjalan otomatis via localStorage.';
    return;
  }

  if (currentServerEnabledState) {
    btn.className = 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition';
    dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
    lbl.textContent = 'Server: ON';
    btn.title = 'Klik untuk menonaktifkan sementara layanan PPDB online';
  } else {
    btn.className = 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold transition';
    dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
    lbl.textContent = 'Server: OFF';
    btn.title = 'Server PPDB sedang OFF. Klik untuk mengaktifkan kembali.';
  }
}

function handleToggleServerStatus() {
  if (window.__BA_LOCAL_FALLBACK__) {
    showToast('Server Apps Script tidak aktif/terhapus. Aplikasi berjalan otomatis di Mode Lokal (localStorage).', 'info');
    return;
  }

  const nextState = !currentServerEnabledState;
  const msg = nextState
    ? 'Aktifkan kembali server PPDB online?'
    : 'Nonaktifkan sementara (OFF) server PPDB online? Wali murid tidak akan bisa mengirim pendaftaran baru sampai diaktifkan lagi.';
  if (!confirm(msg)) return;

  if (typeof window.toggleServerStatusOnCloud !== 'function') {
    showToast('Helper koneksi server belum siap.', 'error');
    return;
  }

  // INFO FROM FRONT END 3: Kirim action 'toggle_server_status' ke Kode.gs -> login_admin.gs
  window.toggleServerStatusOnCloud(nextState)
    .then((res) => {
      if (res && res.localFallback) {
        updateServerStatusButtonUI(true, true);
        showToast('Server cloud tidak terjangkau, beralih ke Mode Lokal.', 'info');
      } else if (res && res.ok) {
        const finalState = typeof res.serverEnabled === 'boolean' ? res.serverEnabled : nextState;
        updateServerStatusButtonUI(finalState, false);
        showToast(finalState ? 'Server PPDB berhasil diaktifkan (ON).' : 'Server PPDB dinonaktifkan (OFF).', finalState ? 'success' : 'warning');
      } else {
        showToast((res && res.error) ? res.error : 'Gagal mengubah status server.', 'error');
      }
    })
    .catch(() => {
      showToast('Gagal terhubung ke server Apps Script.', 'error');
    });
}

window.addEventListener('ba_server_status', (e) => {
  if (e && e.detail) {
    updateServerStatusButtonUI(
      typeof e.detail.enabled === 'boolean' ? e.detail.enabled : true,
      !!e.detail.localFallback
    );
  }
});
// <!-- END EDIT/ADD FRONT END 3 -->

function getInputValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

function setInputValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val !== undefined && val !== null ? val : '';
}

function getCategoryBadgeColor(category) {
  switch (category) {
    case 'Pengumuman': return 'bg-teal-100 text-teal-800';
    case 'Kegiatan': return 'bg-sky-100 text-sky-800';
    case 'Prestasi': return 'bg-teal-100 text-teal-800';
    case 'Info Libur': return 'bg-rose-100 text-rose-800';
    default: return 'bg-purple-100 text-purple-800';
  }
}