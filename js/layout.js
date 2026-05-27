// ============================================
// LAYOUT.JS - Carga del sidebar y navegación común
// ============================================

/**
 * Detecta si la página actual es de administrador
 * @returns {boolean} true si está en carpeta admin
 */
function isAdminPage() {
  return window.location.pathname.includes('/admin/');
}

/**
 * Carga el sidebar según el contexto (usuario o admin)
 */
function loadSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  // Obtener datos del usuario de la sesión
  const user = Session.getUser();
  const userName = user ? user.name : 'Usuario';
  const userRole = user ? (user.role === 'admin' ? 'Administrador' : 'Catedrática') : '';
  const userInitials = user ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'U';

  const admin = isAdminPage();
  const accentColor = admin ? 'var(--admin-accent)' : 'var(--primary)';
  const subtitle = admin ? 'Panel Admin' : 'Recursos Académicos';
  const subtitleClass = admin ? 'admin-subtitle' : '';

  sidebar.className = admin ? 'sidebar admin-theme' : 'sidebar';

  sidebar.innerHTML = `
    <a class="logo-area" href="${admin ? 'dashboard.html' : 'catalogo.html'}">
      <div class="logo-icon">
        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: ${accentColor}; color: white; font-weight: 800; font-size: 0.8rem; border-radius: var(--radius);">
          AU
        </div>
      </div>
      <div class="logo-text">
        AUREA
        <span class="${subtitleClass}">${subtitle}</span>
      </div>
    </a>
    <div class="sidebar-divider"></div>
    <nav class="nav-menu">
      ${getNavItems(admin)}
    </nav>
    
    <!-- Botón de Logout -->
    <div style="padding: 0.5rem 0; border-top: 1px solid var(--border-light); margin-top: auto;">
      <button class="nav-item" onclick="logout()" style="color: #ef4444;">
        <i data-lucide="log-out" style="color: #ef4444;"></i>
        <span>Cerrar Sesión</span>
      </button>
    </div>
    
    <div class="sidebar-footer">
      <div class="user-badge ${admin ? 'admin-user' : ''}" onclick="showToast('Perfil de usuario')">
        <div class="avatar ${admin ? 'admin-avatar' : ''}">
          ${userInitials}
        </div>
        <div class="user-info">
          <p>${userName}</p>
          <small class="${admin ? 'admin-role' : ''}">${userRole}</small>
        </div>
      </div>
    </div>
  `;

  // Marcar la página actual
  highlightCurrentPage(admin);
}

/**
 * Obtiene los items de navegación según el contexto
 * @param {boolean} admin - Si es panel admin
 * @returns {string} HTML de los items de navegación
 */
function getNavItems(admin) {
  if (admin) {
    return `
      <button class="nav-item" data-page="dashboard" onclick="navigateTo('dashboard.html')">
        <i data-lucide="layout-dashboard"></i>
        <span>Dashboard</span>
      </button>
      <div class="nav-section-label">Gestión</div>
      <button class="nav-item" data-page="recursos" onclick="navigateTo('recursos.html')">
        <i data-lucide="box"></i>
        <span>Recursos</span>
        <span class="badge-count">${STORE.recursos.filter(r => r.activo).length}</span>
      </button>
      <button class="nav-item" data-page="reservas" onclick="navigateTo('reservas.html')">
        <i data-lucide="calendar-check"></i>
        <span>Reservas</span>
        <span class="badge-count">${STORE.reservas.filter(r => r.estado === 'pendiente').length}</span>
      </button>
      <button class="nav-item" data-page="catedraticos" onclick="navigateTo('catedraticos.html')">
        <i data-lucide="users"></i>
        <span>Catedráticos</span>
      </button>
      <button class="nav-item" data-page="categorias" onclick="navigateTo('categorias.html')">
        <i data-lucide="folder-tree"></i>
        <span>Categorías</span>
      </button>
    `;
  }

  // Items para usuario normal (catedrático)
  return `
    <button class="nav-item" data-page="catalogo" onclick="navigateTo('catalogo.html')">
      <i data-lucide="layout-grid"></i>
      <span>Catálogo</span>
    </button>
    <button class="nav-item" data-page="calendario" onclick="navigateTo('calendario.html')">
      <i data-lucide="calendar-days"></i>
      <span>Calendario</span>
    </button>
    <button class="nav-item" data-page="mis-reservas" onclick="navigateTo('mis-reservas.html')">
      <i data-lucide="clipboard-list"></i>
      <span>Mis Reservas</span>
      <span class="badge-count">${STORE.reservas.length}</span>
    </button>
    <button class="nav-item" data-page="nueva-reserva" onclick="navigateTo('nueva-reserva.html')">
      <i data-lucide="plus-circle"></i>
      <span>Nueva Reserva</span>
    </button>
  `;
}

/**
 * Marca la página actual en el sidebar
 * @param {boolean} admin - Si es panel admin
 */
function highlightCurrentPage(admin) {
  const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach(item => {
    item.classList.remove('active', 'admin-active');
    if (item.dataset.page === currentPage) {
      item.classList.add('active');
      if (admin) item.classList.add('admin-active');
    }
  });
}

/**
 * Navega a otra página
 * @param {string} url - URL de destino
 */
function navigateTo(url) {
  window.location.href = url;
}

/**
 * Configura los event listeners comunes
 */
function setupCommonEvents() {
  // Cerrar modales con Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modals = document.querySelectorAll('.modal-overlay.active');
      modals.forEach(modal => {
        modal.classList.remove('active');
      });
    }
  });

  // Cerrar modales al hacer clic fuera
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) {
        this.classList.remove('active');
      }
    });
  });
}

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  // Verificar autenticación antes de cargar la página
  if (!requireAuth()) return;
  
  loadSidebar();
  setupCommonEvents();

  // Inicializar iconos de Lucide
  if (window.lucide) {
    lucide.createIcons();
  }
});