/**
 * EduNova Core — Shared state, settings persistence & system-wide utilities
 * Inject this script into every page: <script src="edunova-core.js"></script>
 */

/* ─────────────────────────────────────────────
   SETTINGS STORE  (localStorage-backed)
───────────────────────────────────────────── */
const EduNovaSettings = (() => {
  const KEY = 'edunova_settings';

  const DEFAULTS = {
    theme: 'purple',
    sidebarCollapsed: false,
    showAnnPanel: true,
    compactSidebar: false,
    animations: true,
    denseTables: false,
    defaultStudentView: 'grid',
    language: 'English',
    notif_enrollment: true,
    notif_completion: true,
    notif_attendance: true,
    notif_grades: false,
    notif_maintenance: true,
    notif_newAdmin: true,
    notif_security: true,
    notif_email: true,
    notif_inapp: true,
    notif_sms: false,
    institutionName: 'EduNova University',
    academicYear: '2024 – 2025',
    minAttendance: 60,
    maxStudentsPerCourse: 50,
    institutionAddress: 'Yaoundé, Centre Region, Cameroon',
    maintenanceMode: false,
    selfRegistration: true,
    autoBackup: true,
    adminName: 'Admin User',
    adminEmail: 'admin@edunova.edu',
    adminFirstName: 'Admin',
    adminLastName: 'User',
    adminPhone: '+237 6XX XXX XXXX',
    adminDept: 'Administration',
    adminBio: 'EduNova platform administrator.',
    adminAvatar: null, // base64 or null
    apiBaseUrl: 'https://edunova-8ut1.onrender.com',
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
    } catch { return { ...DEFAULTS }; }
  }

  function save(patch) {
    const current = load();
    const next = { ...current, ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    // Broadcast to same-tab listeners
    window.dispatchEvent(new CustomEvent('edunova:settings', { detail: next }));
    return next;
  }

  function get(key) { return load()[key]; }
  function set(key, val) { return save({ [key]: val }); }
  function getAll() { return load(); }
  function reset() { localStorage.removeItem(KEY); return { ...DEFAULTS }; }

  return { load, save, get, set, getAll, reset };
})();

/* ─────────────────────────────────────────────
   USER SESSION  (sessionStorage-backed, 
   fallback to settings-stored name)
───────────────────────────────────────────── */
const EduNovaUser = {
  getName() {
    return sessionStorage.getItem('edunova_user_name')
      || EduNovaSettings.get('adminName')
      || 'Admin User';
  },
  getEmail() {
    return sessionStorage.getItem('edunova_user_email')
      || EduNovaSettings.get('adminEmail')
      || 'admin@edunova.edu';
  },
  getInitials() {
    const name = this.getName();
    return name.split(' ').map(w => w[0] || '').slice(0, 2).join('').toUpperCase() || 'AD';
  },
  set(name, email) {
    if (name) { sessionStorage.setItem('edunova_user_name', name); EduNovaSettings.set('adminName', name); }
    if (email) { sessionStorage.setItem('edunova_user_email', email); EduNovaSettings.set('adminEmail', email); }
  },
  clear() {
    sessionStorage.removeItem('edunova_user_name');
    sessionStorage.removeItem('edunova_user_email');
  }
};

/* ─────────────────────────────────────────────
   THEME ENGINE  (applies CSS vars globally)
───────────────────────────────────────────── */
const THEMES = {
  purple: { '--pu':'#6D28D9','--pu-soft':'#A78BFA','--pu-deep':'#4C1D95','--pu-pale':'#F5F3FF','--pu-mid':'#EDE9FE','--pk':'#EC4899','--pk-soft':'#F9A8D4','--pk-pale':'#FDF2F8','--bg':'#F4F2FF','--card':'#ffffff','--text':'#1E1B4B','--muted':'#6B7280','--border':'#E5E0F5','--sidebar':'linear-gradient(175deg,#2D1B69 0%,#4C1D95 45%,#6D28D9 100%)' },
  teal:   { '--pu':'#0F766E','--pu-soft':'#5EEAD4','--pu-deep':'#134E4A','--pu-pale':'#F0FDFA','--pu-mid':'#CCFBF1','--pk':'#06B6D4','--pk-soft':'#A5F3FC','--pk-pale':'#ECFEFF','--bg':'#F0FDFC','--card':'#ffffff','--text':'#134E4A','--muted':'#6B7280','--border':'#CCFBF1','--sidebar':'linear-gradient(175deg,#042F2E 0%,#0F766E 45%,#0D9488 100%)' },
  amber:  { '--pu':'#B45309','--pu-soft':'#FCD34D','--pu-deep':'#78350F','--pu-pale':'#FFFBEB','--pu-mid':'#FEF3C7','--pk':'#F59E0B','--pk-soft':'#FDE68A','--pk-pale':'#FFFBEB','--bg':'#FFFDF5','--card':'#ffffff','--text':'#451A03','--muted':'#6B7280','--border':'#FDE68A','--sidebar':'linear-gradient(175deg,#451A03 0%,#92400E 45%,#B45309 100%)' },
  blue:   { '--pu':'#1D4ED8','--pu-soft':'#93C5FD','--pu-deep':'#1E3A8A','--pu-pale':'#EFF6FF','--pu-mid':'#DBEAFE','--pk':'#6366F1','--pk-soft':'#C7D2FE','--pk-pale':'#EEF2FF','--bg':'#F0F4FF','--card':'#ffffff','--text':'#1E3A8A','--muted':'#6B7280','--border':'#DBEAFE','--sidebar':'linear-gradient(175deg,#0F172A 0%,#1E3A8A 45%,#1D4ED8 100%)' },
  green:  { '--pu':'#166534','--pu-soft':'#86EFAC','--pu-deep':'#14532D','--pu-pale':'#F0FDF4','--pu-mid':'#DCFCE7','--pk':'#22C55E','--pk-soft':'#BBF7D0','--pk-pale':'#F0FDF4','--bg':'#F0FDF5','--card':'#ffffff','--text':'#14532D','--muted':'#6B7280','--border':'#DCFCE7','--sidebar':'linear-gradient(175deg,#052E16 0%,#14532D 45%,#166534 100%)' },
  dark:   { '--pu':'#A78BFA','--pu-soft':'#C4B5FD','--pu-deep':'#7C3AED','--pu-pale':'#1E1B2E','--pu-mid':'#2D2A45','--pk':'#F472B6','--pk-soft':'#FBCFE8','--pk-pale':'#2D1F2E','--bg':'#0F0E1A','--card':'#1A1827','--text':'#E9E6FF','--muted':'#9CA3AF','--border':'#2D2A45','--sidebar':'linear-gradient(175deg,#0A0914 0%,#130F28 45%,#1E1840 100%)' },
};

const EduNovaTheme = {
  apply(name, broadcast = true) {
    const t = THEMES[name]; if (!t) return;
    const root = document.documentElement;
    Object.entries(t).forEach(([k, v]) => { if (k !== '--sidebar') root.style.setProperty(k, v); });
    // Sidebar gradient
    const sb = document.getElementById('sidebar');
    if (sb) sb.style.background = t['--sidebar'];
    // Toggle button border
    const tb = document.querySelector('.toggle-btn');
    if (tb) tb.style.borderColor = t['--bg'];
    // Skeleton shimmer colours
    const sk = document.getElementById('skelStyle');
    if (sk) sk.textContent = name === 'dark'
      ? '.skel{background:linear-gradient(90deg,#2D2A45 25%,#1E1B2E 50%,#2D2A45 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:6px}@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}'
      : '.skel{background:linear-gradient(90deg,#EDE9FE 25%,#F5F3FF 50%,#EDE9FE 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:6px}@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}';
    // Mark active swatch(es)
    document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
    const themeNames = ['purple','teal','amber','blue','green','dark'];
    document.querySelectorAll('.theme-swatch').forEach((s, i) => {
      if (themeNames[i] === name) s.classList.add('active');
    });
    // Mark theme card in settings
    document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('selected'));
    const idx = themeNames.indexOf(name);
    if (idx >= 0) document.querySelectorAll('.theme-card')[idx]?.classList.add('selected');

    if (broadcast) EduNovaSettings.set('theme', name);
  },

  init() {
    const saved = EduNovaSettings.get('theme') || 'purple';
    this.apply(saved, false);
  }
};

/* ─────────────────────────────────────────────
   SIDEBAR STATE  (collapsed / panel visibility)
───────────────────────────────────────────── */
const EduNovaSidebar = {
  init() {
    const settings = EduNovaSettings.getAll();
    const sb = document.getElementById('sidebar');
    if (!sb) return;

    // Compact / collapsed on load
    if (settings.compactSidebar && window.innerWidth > 900) {
      sb.classList.add('collapsed');
      const ic = document.getElementById('toggleIcon');
      if (ic) ic.className = 'ti ti-chevron-right';
    }

    // Announcement panel visibility
    const annPanel = document.getElementById('annPanel');
    if (annPanel) annPanel.style.display = settings.showAnnPanel ? '' : 'none';

    // Admin info
    this.updateAdminInfo();
  },

  updateAdminInfo() {
    const name = EduNovaUser.getName();
    const email = EduNovaUser.getEmail();
    const initials = EduNovaUser.getInitials();
    const avatar = EduNovaSettings.get('adminAvatar');

    const nameEls = document.querySelectorAll('#sidebarName, #adminName');
    nameEls.forEach(el => { if (el) el.textContent = name; });

    const roleEls = document.querySelectorAll('#sidebarRole, #adminRole');
    roleEls.forEach(el => { if (el) el.textContent = EduNovaSettings.get('adminRole') || 'Super Admin'; });

    const avaEls = document.querySelectorAll('#sidebarAva, #adminAva');
    avaEls.forEach(el => {
      if (!el) return;
      if (avatar) {
        // preserve the online dot if present
        const onlineDot = el.querySelector('.admin-online');
        el.innerHTML = `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>`;
        if (onlineDot) el.appendChild(onlineDot.cloneNode(true));
      } else {
        const onlineDot = el.querySelector('.admin-online');
        el.textContent = initials;
        if (onlineDot) el.appendChild(onlineDot.cloneNode(true));
      }
    });
  }
};

/* ─────────────────────────────────────────────
   NOTIFICATIONS BELL  (dot + badge sync)
───────────────────────────────────────────── */
const EduNovaNotifBell = {
  setCount(n) {
    const badges = document.querySelectorAll('#nav-notif-badge, #topbarDot');
    badges.forEach(el => {
      if (!el) return;
      if (el.classList.contains('dot')) {
        el.style.display = n > 0 ? '' : 'none';
      } else {
        el.textContent = n > 0 ? n : '';
        el.style.display = n > 0 ? '' : 'none';
      }
    });
  }
};

/* ─────────────────────────────────────────────
   TOAST  (global, works on any page)
───────────────────────────────────────────── */
function showGlobalToast(msg, type = 'success') {
  let wrap = document.getElementById('toastWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toastWrap';
    wrap.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none';
    document.body.appendChild(wrap);
  }
  const icons = { success: 'ti-circle-check', warn: 'ti-alert-circle', danger: 'ti-alert-triangle', info: 'ti-info-circle' };
  const bgs = { success: '#10B981', warn: '#F59E0B', danger: '#EF4444', info: '#6D28D9' };
  const t = document.createElement('div');
  t.style.cssText = `display:flex;align-items:center;gap:10px;padding:11px 18px;border-radius:12px;font-size:13px;font-weight:600;color:#fff;background:${bgs[type]||bgs.info};box-shadow:0 6px 20px rgba(0,0,0,.2);transform:translateX(110%);transition:transform .3s cubic-bezier(.34,1.56,.64,1);pointer-events:all;max-width:320px;font-family:'DM Sans',sans-serif`;
  t.innerHTML = `<i class="ti ${icons[type]||'ti-info-circle'}" style="font-size:16px;flex-shrink:0"></i><span>${msg}</span>`;
  wrap.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.style.transform = 'translateX(0)'));
  setTimeout(() => { t.style.transform = 'translateX(110%)'; setTimeout(() => t.remove(), 350); }, 3200);
}

/* ─────────────────────────────────────────────
   API BASE URL  helper
───────────────────────────────────────────── */
function getApiBaseUrl() {
  return (EduNovaSettings.get('apiBaseUrl') || 'https://edunova-8ut1.onrender.com').replace(/\/$/, '');
}

/* ─────────────────────────────────────────────
   AUTO-INIT on every page load
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  EduNovaTheme.init();
  EduNovaSidebar.init();

  // Listen for settings changes from the settings page
  window.addEventListener('edunova:settings', (e) => {
    const s = e.detail;
    EduNovaTheme.apply(s.theme || 'purple', false);
    EduNovaSidebar.init();
  });
});

/* Expose globals */
window.EduNovaSettings  = EduNovaSettings;
window.EduNovaUser      = EduNovaUser;
window.EduNovaTheme     = EduNovaTheme;
window.EduNovaSidebar   = EduNovaSidebar;
window.THEMES           = THEMES;
window.showGlobalToast  = showGlobalToast;
window.getApiBaseUrl    = getApiBaseUrl;