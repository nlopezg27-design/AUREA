// ============================================
// CATALOGO.JS - Lógica del catálogo de recursos
// ============================================

let chipFilterActive = 'all';

/**
 * Filtra y renderiza el catálogo
 */
function filtrarCatalogo() {
  const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const category = document.getElementById('categoryFilter')?.value || 'all';

  let recursos = STORE.recursos.filter(r => r.activo);

  // Filtrar por búsqueda
  if (searchTerm) {
    recursos = recursos.filter(r =>
      r.nombre.toLowerCase().includes(searchTerm) ||
      r.descripcion.toLowerCase().includes(searchTerm) ||
      r.categoria.toLowerCase().includes(searchTerm) ||
      r.ubicacion.toLowerCase().includes(searchTerm)
    );
  }

  // Filtrar por categoría
  if (category !== 'all') {
    recursos = recursos.filter(r => r.categoria === category);
  }

  renderizarCatalogo(recursos);
}

/**
 * Cambia el filtro de chips
 */
function setChipFilter(chip, filter) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  chipFilterActive = filter;
  filtrarCatalogo();
}

/**
 * Renderiza las tarjetas del catálogo
 */
function renderizarCatalogo(recursos) {
  const grid = document.getElementById('resourcesGrid');
  const countEl = document.getElementById('catalogoCount');
  if (!grid) return;

  if (countEl) {
    countEl.textContent = recursos.length;
  }

  const iconos = {
    laboratorio: 'flask-conical',
    auditorio: 'presentation',
    equipo: 'monitor'
  };

  if (recursos.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <i data-lucide="search" width="48" height="48" style="margin-bottom: 1rem; opacity: 0.3;"></i>
        <p style="font-size: 1.1rem; font-weight: 600;">No se encontraron recursos</p>
        <p style="font-size: 0.85rem;">Intenta con otros filtros o términos de búsqueda</p>
      </div>
    `;
  } else {
    grid.innerHTML = recursos.map(r => `
      <div class="resource-card" onclick="verRecurso(${r.id})">
        <div class="card-img ${r.imagen || 'variant-1'}">
          <i data-lucide="${iconos[r.categoria] || 'box'}" width="44" height="44"></i>
          <span class="status-badge">
            <span class="status-dot"></span> Disponible
          </span>
        </div>
        <div class="card-body">
          <span class="category-tag">${capitalize(r.categoria)}</span>
          <h3 class="resource-name">${r.nombre}</h3>
          <p class="resource-desc">${r.descripcion}</p>
          <div class="card-footer">
            <span class="capacity">
              <i data-lucide="users" width="14" height="14"></i> ${r.capacidad}
            </span>
            <button class="btn-reserve" onclick="event.stopPropagation(); reservarRecurso(${r.id})">
              <i data-lucide="calendar-plus" width="14" height="14"></i> Reservar
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Re-inicializar iconos de Lucide
  if (window.lucide) {
    lucide.createIcons();
  }
}

/**
 * Muestra detalles de un recurso
 */
function verRecurso(id) {
  const recurso = STORE.getRecursoById(id);
  if (recurso) {
    showToast(`📋 ${recurso.nombre} - ${recurso.ubicacion}`, 'info');
  }
}

/**
 * Redirige al formulario de reserva con el recurso preseleccionado
 */
function reservarRecurso(id) {
  // ✅ CORREGIDO: nueva-reserva.html está en la misma carpeta que catalogo.html
  window.location.href = `nueva-reserva.html?recurso=${id}`;
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
  filtrarCatalogo();
});