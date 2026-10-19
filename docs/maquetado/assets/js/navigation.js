/* SmartEdu — Navigation, UI Render & Modal Controls
   Cosmic Explorer Light — Updated App Shell */

document.addEventListener("DOMContentLoaded", () => {
  injectSidebar();
  injectToastContainer();
  setupModalListeners();

  window.addEventListener("smarteduStateChange", (e) => {
    updateTopStats(e.detail);
  });
});

/* ─────────────────────────────────────
   SIDEBAR INJECTION (shared across all pages)
───────────────────────────────────── */
const NAV_ITEMS = [
  { section: "Principal" },
  { label: "Dashboard",          href: "dashboard.html",     icon: "🏠", id: "nav-dashboard" },
  { label: "Resumen de IA",      href: "resumidor.html",     icon: "✨", id: "nav-resumidor" },
  { label: "Roadmap Adaptativo", href: "roadmap.html",       icon: "🗺️", id: "nav-roadmap" },
  { label: "Trivia 1vs1",        href: "trivia.html",        icon: "⚔️", id: "nav-trivia" },
  { section: "Comunidad" },
  { label: "Tienda de Puntos",   href: "tienda.html",        icon: "🛒", id: "nav-tienda" },
  { label: "Clasificación ELO",  href: "leaderboard.html",   icon: "🏆", id: "nav-leaderboard" },
  { label: "Comunidad",          href: "comunidad.html",     icon: "👥", id: "nav-comunidad" },
  { section: "Cuenta" },
  { label: "Mi Cuenta",          href: "cuenta.html",        icon: "👤", id: "nav-cuenta" },
  { label: "Suscripción",        href: "suscripciones.html", icon: "💳", id: "nav-suscripcion" },
  { label: "Ajustes",            href: "ajustes.html",       icon: "⚙️", id: "nav-ajustes" },
];

function injectSidebar() {
  const existing = document.getElementById("sidebar");
  if (!existing) return; // Only inject if placeholder exists

  const state = window.SmartState.data;
  const u = state.user;
  const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';

  let navHTML = '';
  for (const item of NAV_ITEMS) {
    if (item.section) {
      navHTML += `<span class="nav-section-title">${item.section}</span>`;
    } else {
      const isActive = currentPage === item.href ? 'active' : '';
      navHTML += `
        <a href="${item.href}" class="nav-item ${isActive}" id="${item.id}" aria-current="${isActive ? 'page' : 'false'}">
          <span class="nav-icon" aria-hidden="true">${item.icon}</span>
          ${item.label}
        </a>`;
    }
  }

  existing.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-badge" aria-hidden="true">SE</div>
      <span class="logo-text">SmartEdu</span>
    </div>
    <nav class="sidebar-nav" aria-label="Menú principal">
      ${navHTML}
    </nav>
    <a href="cuenta.html" class="sidebar-user" style="text-decoration:none;cursor:pointer;" title="Ver Mi Cuenta">
      <div class="avatar" aria-label="Avatar de ${u.name}">${u.avatar || 'MB'}</div>
      <div class="user-info">
        <div class="user-name">${u.name}</div>
        <div class="user-level">Plan ${u.plan}</div>
      </div>
    </a>
  `;
}

function injectToastContainer() {
  if (!document.getElementById("toast-container")) {
    const tc = document.createElement("div");
    tc.id = "toast-container";
    tc.className = "toast-container";
    tc.setAttribute("aria-live", "polite");
    tc.setAttribute("aria-atomic", "true");
    document.body.appendChild(tc);
  }
}

/* ─────────────────────────────────────
   UPDATE TOP STATS (for pages that have them)
───────────────────────────────────── */
function updateTopStats(state) {
  const u = state.user;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('stat-streak', u.streakDays);
  set('stat-elo',    u.elo.toLocaleString('es-AR'));
  set('stat-xp',     u.xp.toLocaleString('es-AR'));
  set('stat-level',  u.level);
  set('stat-coins',  u.coins.toLocaleString('es-AR'));
}

/* ─────────────────────────────────────
   GLOBAL UI HELPERS
───────────────────────────────────── */
window.SmartEduUI = {
  showToast(message, type = "primary") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span style="font-size:20px;" aria-hidden="true">🚀</span>
      <div>
        <div style="font-weight:700;font-size:13px;color:var(--text-heading);">SmartEdu</div>
        <div style="font-size:13px;color:var(--text-muted);">${message}</div>
      </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(110%)";
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  },

  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
  },

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active");
  }
};

function setupModalListeners() {
  document.querySelectorAll(".modal-close, [data-modal-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const modal = e.target.closest(".modal-overlay");
      if (modal) modal.classList.remove("active");
    });
  });
}
