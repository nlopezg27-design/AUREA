// ============================================
// ADMIN.JS - Lógica completa del panel admin
// ============================================

const AdminManager = {
  // Estado actual
  currentView: 'dashboard',
  currentFilters: {
    recursos: 'todos',
    reservas: 'todas',
    catedraticos: 'todos'
  },

  /**
   * Inicializa el panel admin
   */
  init() {
    this.detectarVistaActual();
    this.cargarEstadisticasDashboard();
    this.setupFilters();
    this.setupModals();
  },

  /**
   * Detecta qué vista del admin está activa
   */
  detectarVistaActual() {
    const path = window.location.pathname;
    if (path.includes('recursos')) this.currentView = 'recursos';
    else if (path.includes('reservas')) this.currentView = 'reservas';
    else if (path.includes('catedraticos')) this.currentView = 'catedraticos';
    else if (path.includes('categorias')) this.currentView = 'categorias';
    else this.currentView = 'dashboard';
  },

  /**
   * Carga estadísticas en el dashboard
   */
  cargarEstadisticasDashboard() {
    const stats = STORE.getStats();
    
    // Actualizar contadores en el dashboard
    const statElements = {
      'stat-recursos': stats.totalRecursos,
      'stat-reservas': stats.totalReservas,
      'stat-catedraticos': stats.totalCatedraticos,
      'stat-conflictos': stats.conflictos
    };

    Object.entries(statElements).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  },

  /**
   * Configura filtros de todas las vistas
   */
  setupFilters() {
    // Filtros de píldoras
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        const parent = e.target.closest('.filters-bar');
        if (parent) {
          parent.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
        }

        const filter = pill.dataset.filter;
        if (filter) {
          this.aplicarFiltro(filter);
        }
      });
    });

    // Búsqueda en tiempo real
    const searchInputs = document.querySelectorAll('.search-input');
    searchInputs.forEach(input => {
      input.addEventListener('input', debounce(() => {
        this.refrescarVistaActual();
      }, 300));
    });
  },

  /**
   * Aplica filtro según la vista actual
   */
  aplicarFiltro(filter) {
    switch (this.currentView) {
      case 'recursos':
        this.currentFilters.recursos = filter;
        this.renderizarRecursos();
        break;
      case 'reservas':
        this.currentFilters.reservas = filter;
        this.renderizarReservas();
        break;
      case 'catedraticos':
        this.currentFilters.catedraticos = filter;
        this.renderizarCatedraticos();
        break;
    }
  },

  /**
   * Refresca la vista actual
   */
  refrescarVistaActual() {
    switch (this.currentView) {
      case 'dashboard':
        this.cargarEstadisticasDashboard();
        this.renderizarUltimasReservas();
        break;
      case 'recursos':
        this.renderizarRecursos();
        break;
      case 'reservas':
        this.renderizarReservas();
        break;
      case 'catedraticos':
        this.renderizarCatedraticos();
        break;
      case 'categorias':
        this.renderizarCategorias();
        break;
    }
  },

  // ============================================
  // GESTIÓN DE RECURSOS
  // ============================================

  renderizarRecursos() {
    const tbody = document.getElementById('recursosTableBody');
    if (!tbody) return;

    const searchTerm = document.querySelector('#recursosView .search-input')?.value.toLowerCase() || '';
    let recursos = [...STORE.recursos];

    // Aplicar filtro
    if (this.currentFilters.recursos !== 'todos') {
      recursos = recursos.filter(r => r.categoria === this.currentFilters.recursos);
    }

    // Aplicar búsqueda
    if (searchTerm) {
      recursos = recursos.filter(r =>
        r.nombre.toLowerCase().includes(searchTerm) ||
        r.ubicacion.toLowerCase().includes(searchTerm) ||
        r.categoria.toLowerCase().includes(searchTerm)
      );
    }

    // Actualizar contadores
    const showing = document.getElementById('recursosShowing');
    const total = document.getElementById('recursosTotal');
    if (showing) showing.textContent = `1–${recursos.length}`;
    if (total) total.textContent = recursos.length;

    // Iconos por categoría
    const iconos = {
      laboratorio: 'flask-conical',
      auditorio: 'presentation',
      equipo: 'monitor'
    };

    // Renderizar tabla
    tbody.innerHTML = recursos.map(r => `
      <tr>
        <td>
          <div class="resource-cell">
            <div class="resource-icon-small">
              <i data-lucide="${iconos[r.categoria] || 'box'}" width="16" height="16"></i>
            </div>
            <strong>${r.nombre}</strong>
          </div>
        </td>
        <td>
          <span class="badge badge-${this.getCategoriaColor(r.categoria)}">
            <span class="badge-dot"></span>
            ${capitalize(r.categoria)}
          </span>
        </td>
        <td>${r.capacidad}</td>
        <td>${r.ubicacion}</td>
        <td>
          <label class="toggle-switch">
            <input type="checkbox" ${r.activo ? 'checked' : ''} 
                   onchange="AdminManager.toggleRecurso(${r.id}, this)">
            <span class="toggle-slider"></span>
          </label>
        </td>
        <td>
          <div class="action-btns">
            <button class="btn-sm btn-sm-edit" onclick="AdminManager.editarRecurso(${r.id})">
              <i data-lucide="pencil" width="12" height="12"></i> Editar
            </button>
            <button class="btn-sm btn-sm-danger" onclick="AdminManager.eliminarRecurso(${r.id})">
              <i data-lucide="trash-2" width="12" height="12"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  },

  getCategoriaColor(categoria) {
    const colors = {
      laboratorio: 'purple',
      auditorio: 'info',
      equipo: 'warning'
    };
    return colors[categoria] || 'purple';
  },

  abrirModalRecurso(recursoId = null) {
    const modal = document.getElementById('recursoModal');
    const title = document.getElementById('recursoModalTitle');
    if (!modal) return;

    if (recursoId) {
      const recurso = STORE.getRecursoById(recursoId);
      if (recurso) {
        title.textContent = 'Editar Recurso';
        document.getElementById('recursoId').value = recurso.id;
        document.getElementById('recursoNombre').value = recurso.nombre;
        document.getElementById('recursoCategoria').value = capitalize(recurso.categoria);
        document.getElementById('recursoCapacidad').value = recurso.capacidad;
        document.getElementById('recursoUbicacion').value = recurso.ubicacion;
        document.getElementById('recursoDescripcion').value = recurso.descripcion || '';
      }
    } else {
      title.textContent = 'Nuevo Recurso';
      document.getElementById('recursoId').value = '';
      document.getElementById('recursoNombre').value = '';
      document.getElementById('recursoCategoria').value = 'Laboratorio';
      document.getElementById('recursoCapacidad').value = '';
      document.getElementById('recursoUbicacion').value = '';
      document.getElementById('recursoDescripcion').value = '';
    }

    modal.classList.add('active');
  },

  cerrarModalRecurso() {
    const modal = document.getElementById('recursoModal');
    if (modal) modal.classList.remove('active');
  },

  guardarRecurso() {
    const id = document.getElementById('recursoId').value;
    const data = {
      nombre: document.getElementById('recursoNombre').value,
      categoria: document.getElementById('recursoCategoria').value.toLowerCase(),
      capacidad: document.getElementById('recursoCapacidad').value,
      ubicacion: document.getElementById('recursoUbicacion').value,
      descripcion: document.getElementById('recursoDescripcion').value
    };

    // Validar
    if (!data.nombre || !data.capacidad || !data.ubicacion) {
      showToast('❌ Complete todos los campos obligatorios', 'error');
      return;
    }

    if (id) {
      // Editar
      STORE.updateRecurso(id, data);
      showToast('✅ Recurso actualizado exitosamente', 'success');
    } else {
      // Nuevo
      STORE.addRecurso(data);
      showToast('✅ Recurso creado exitosamente', 'success');
    }

    this.cerrarModalRecurso();
    this.renderizarRecursos();
    this.cargarEstadisticasDashboard();
  },

  toggleRecurso(id, checkbox) {
    const recurso = STORE.toggleRecurso(id);
    if (recurso) {
      showToast(
        recurso.activo ? '✅ Recurso activado' : '⚠️ Recurso desactivado',
        recurso.activo ? 'success' : 'warning'
      );
      this.renderizarRecursos();
      this.cargarEstadisticasDashboard();
    }
  },

  editarRecurso(id) {
    this.abrirModalRecurso(id);
  },

  eliminarRecurso(id) {
    const recurso = STORE.getRecursoById(id);
    if (!recurso) return;

    if (confirm(`¿Está seguro de eliminar "${recurso.nombre}"? Esta acción no se puede deshacer.`)) {
      STORE.deleteRecurso(id);
      showToast('🗑️ Recurso eliminado permanentemente', 'error');
      this.renderizarRecursos();
      this.cargarEstadisticasDashboard();
    }
  },

  // ============================================
  // GESTIÓN DE RESERVAS
  // ============================================

  renderizarReservas() {
    const tbody = document.getElementById('adminReservasTable');
    if (!tbody) return;

    const searchTerm = document.querySelector('#reservasView .search-input')?.value.toLowerCase() || '';
    let reservas = [...STORE.reservas];

    // Aplicar filtro
    if (this.currentFilters.reservas !== 'todas') {
      reservas = reservas.filter(r => {
        if (this.currentFilters.reservas === 'pendientes') return r.estado === 'pendiente';
        if (this.currentFilters.reservas === 'aprobadas') return r.estado === 'aprobada';
        if (this.currentFilters.reservas === 'canceladas') return r.estado === 'cancelada';
        return true;
      });
    }

    // Aplicar búsqueda
    if (searchTerm) {
      reservas = reservas.filter(r =>
        r.recursoNombre.toLowerCase().includes(searchTerm) ||
        r.usuario.toLowerCase().includes(searchTerm) ||
        r.curso.toLowerCase().includes(searchTerm)
      );
    }

    // Actualizar contadores
    const showing = document.getElementById('adminReservasShowing');
    const total = document.getElementById('adminReservasTotal');
    if (showing) showing.textContent = `1–${reservas.length}`;
    if (total) total.textContent = reservas.length;

    const badgeClasses = {
      aprobada: 'badge-success',
      pendiente: 'badge-warning',
      cancelada: 'badge-danger'
    };

    tbody.innerHTML = reservas.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>
          <div class="user-cell">
            <div class="user-avatar-small" style="background:#008080;">
              ${r.usuario.split(' ').map(n => n[0]).join('')}
            </div>
            ${r.usuario}
          </div>
        </td>
        <td>${r.recursoNombre}</td>
        <td>${formatDate(r.fecha)}</td>
        <td>${r.horaInicio} – ${r.horaFin}</td>
        <td>
          <span class="badge ${badgeClasses[r.estado]}">
            <span class="badge-dot"></span>
            ${capitalize(r.estado)}
          </span>
        </td>
        <td>
          <div class="action-btns">
            ${r.estado === 'pendiente' ? `
              <button class="btn-sm btn-sm-success" onclick="AdminManager.cambiarEstadoReserva(${r.id}, 'aprobada')">
                <i data-lucide="check" width="12" height="12"></i> Aprobar
              </button>
              <button class="btn-sm btn-sm-danger" onclick="AdminManager.cambiarEstadoReserva(${r.id}, 'cancelada')">
                <i data-lucide="x" width="12" height="12"></i> Rechazar
              </button>
            ` : ''}
            <button class="btn-sm btn-sm-outline" onclick="AdminManager.verDetalleReserva(${r.id})">
              <i data-lucide="eye" width="12" height="12"></i> Ver
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  },

  cambiarEstadoReserva(id, estado) {
    const reserva = STORE.updateReservaEstado(id, estado);
    if (reserva) {
      const mensajes = {
        aprobada: '✅ Reserva aprobada exitosamente',
        cancelada: '❌ Reserva rechazada'
      };
      showToast(mensajes[estado], estado === 'aprobada' ? 'success' : 'error');
      this.renderizarReservas();
      this.cargarEstadisticasDashboard();
    }
  },

  verDetalleReserva(id) {
    const reserva = STORE.reservas.find(r => r.id === id);
    if (reserva) {
      const detalles = `
        📋 Reserva #${reserva.id}
        📦 Recurso: ${reserva.recursoNombre}
        👤 Usuario: ${reserva.usuario}
        📚 Curso: ${reserva.curso}
        🏷️ Motivo: ${reserva.motivo}
        📅 Fecha: ${formatDate(reserva.fecha)}
        🕐 Horario: ${reserva.horaInicio} – ${reserva.horaFin}
        📊 Estado: ${capitalize(reserva.estado)}
      `;
      alert(detalles);
    }
  },

  renderizarUltimasReservas() {
    const tbody = document.getElementById('adminDashboardTable');
    if (!tbody) return;

    const reservas = STORE.reservas.slice(0, 5);
    const badgeClasses = {
      aprobada: 'badge-success',
      pendiente: 'badge-warning',
      cancelada: 'badge-danger'
    };

    tbody.innerHTML = reservas.map(r => `
      <tr>
        <td>
          <div class="resource-cell">
            <div class="resource-icon-small">
              <i data-lucide="box" width="16" height="16"></i>
            </div>
            ${r.recursoNombre}
          </div>
        </td>
        <td>
          <div class="user-cell">
            <div class="user-avatar-small" style="background:#008080;">
              ${r.usuario.split(' ').map(n => n[0]).join('')}
            </div>
            ${r.usuario}
          </div>
        </td>
        <td>${formatDate(r.fecha)}</td>
        <td>
          <span class="badge ${badgeClasses[r.estado]}">
            <span class="badge-dot"></span>
            ${capitalize(r.estado)}
          </span>
        </td>
        <td>
          <div class="action-btns">
            ${r.estado === 'pendiente' ? `
              <button class="btn-sm btn-sm-success" onclick="AdminManager.cambiarEstadoReserva(${r.id}, 'aprobada')">
                <i data-lucide="check" width="12" height="12"></i>
              </button>
            ` : ''}
            <button class="btn-sm btn-sm-outline" onclick="AdminManager.verDetalleReserva(${r.id})">
              <i data-lucide="eye" width="12" height="12"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  },

  // ============================================
  // GESTIÓN DE CATEDRÁTICOS
  // ============================================

  renderizarCatedraticos() {
    const tbody = document.getElementById('catedraticosTableBody');
    if (!tbody) return;

    const searchTerm = document.querySelector('#catedraticosView .search-input')?.value.toLowerCase() || '';
    let catedraticos = [...STORE.catedraticos];

    // Aplicar filtro
    if (this.currentFilters.catedraticos === 'activos') {
      catedraticos = catedraticos.filter(c => c.activo);
    } else if (this.currentFilters.catedraticos === 'inactivos') {
      catedraticos = catedraticos.filter(c => !c.activo);
    }

    // Aplicar búsqueda
    if (searchTerm) {
      catedraticos = catedraticos.filter(c =>
        c.nombre.toLowerCase().includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm)
      );
    }

    // Actualizar contadores
    const showing = document.getElementById('catedraticosShowing');
    const total = document.getElementById('catedraticosTotal');
    if (showing) showing.textContent = `1–${catedraticos.length}`;
    if (total) total.textContent = catedraticos.length;

    tbody.innerHTML = catedraticos.map(c => `
      <tr>
        <td>
          <div class="user-cell">
            <div class="user-avatar-small" style="background:${c.color || '#008080'};">
              ${c.nombre.split(' ').map(n => n[0]).join('')}
            </div>
            <strong>${c.nombre}</strong>
          </div>
        </td>
        <td>${c.email}</td>
        <td><code style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:0.75rem;">${c.googleId}</code></td>
        <td>${formatDate(c.fechaRegistro)}</td>
        <td>
          <label class="toggle-switch">
            <input type="checkbox" ${c.activo ? 'checked' : ''} 
                   onchange="AdminManager.toggleCatedratico(${c.id}, this)">
            <span class="toggle-slider"></span>
          </label>
        </td>
        <td>
          <div class="action-btns">
            <button class="btn-sm btn-sm-edit" onclick="AdminManager.editarCatedratico(${c.id})">
              <i data-lucide="pencil" width="12" height="12"></i>
            </button>
            <button class="btn-sm btn-sm-danger" onclick="AdminManager.eliminarCatedratico(${c.id})">
              <i data-lucide="user-x" width="12" height="12"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  },

  abrirModalCatedratico(catedraticoId = null) {
    const modal = document.getElementById('catedraticoModal');
    if (!modal) return;

    if (catedraticoId) {
      const catedratico = STORE.getCatedraticoById(catedraticoId);
      if (catedratico) {
        document.getElementById('catedraticoModalTitle').textContent = 'Editar Catedrático';
        document.getElementById('catedraticoId').value = catedratico.id;
        document.getElementById('catedraticoNombre').value = catedratico.nombre;
        document.getElementById('catedraticoEmail').value = catedratico.email;
      }
    } else {
      document.getElementById('catedraticoModalTitle').textContent = 'Nuevo Catedrático';
      document.getElementById('catedraticoId').value = '';
      document.getElementById('catedraticoNombre').value = '';
      document.getElementById('catedraticoEmail').value = '';
    }

    modal.classList.add('active');
  },

  cerrarModalCatedratico() {
    const modal = document.getElementById('catedraticoModal');
    if (modal) modal.classList.remove('active');
  },

  guardarCatedratico() {
    const id = document.getElementById('catedraticoId').value;
    const nombre = document.getElementById('catedraticoNombre').value;
    const email = document.getElementById('catedraticoEmail').value;

    if (!nombre || !email) {
      showToast('❌ Complete todos los campos', 'error');
      return;
    }

    if (id) {
      // Editar (simplificado)
      showToast('✅ Catedrático actualizado', 'success');
    } else {
      STORE.addCatedratico({ nombre, email, googleId: 'g-usr-' + Date.now() });
      showToast('✅ Catedrático creado exitosamente', 'success');
    }

    this.cerrarModalCatedratico();
    this.renderizarCatedraticos();
    this.cargarEstadisticasDashboard();
  },

  toggleCatedratico(id, checkbox) {
    const catedratico = STORE.toggleCatedratico(id);
    if (catedratico) {
      showToast(
        catedratico.activo ? '✅ Catedrático activado' : '⚠️ Catedrático desactivado',
        catedratico.activo ? 'success' : 'warning'
      );
      this.cargarEstadisticasDashboard();
    }
  },

  editarCatedratico(id) {
    this.abrirModalCatedratico(id);
  },

  eliminarCatedratico(id) {
    const catedratico = STORE.getCatedraticoById(id);
    if (!catedratico) return;

    if (confirm(`¿Está seguro de eliminar a "${catedratico.nombre}"?`)) {
      const index = STORE.catedraticos.findIndex(c => c.id === id);
      if (index !== -1) {
        STORE.catedraticos.splice(index, 1);
        STORE._save();
        showToast('🗑️ Catedrático eliminado', 'error');
        this.renderizarCatedraticos();
        this.cargarEstadisticasDashboard();
      }
    }
  },

  // ============================================
  // GESTIÓN DE CATEGORÍAS Y MOTIVOS
  // ============================================

  renderizarCategorias() {
    const tbodyCategorias = document.getElementById('categoriasTableBody');
    const tbodyMotivos = document.getElementById('motivosTableBody');

    if (tbodyCategorias) {
      tbodyCategorias.innerHTML = STORE.categorias.map(c => `
        <tr>
          <td>
            <span class="badge badge-${c.color || 'purple'}">
              <span class="badge-dot"></span> ${c.nombre}
            </span>
          </td>
          <td>${c.descripcion}</td>
          <td><strong>${STORE.recursos.filter(r => r.categoria === c.nombre.toLowerCase()).length}</strong></td>
          <td>
            <div class="action-btns">
              <button class="btn-sm btn-sm-edit" onclick="AdminManager.editarCategoria(${c.id})">
                <i data-lucide="pencil" width="11" height="11"></i>
              </button>
              <button class="btn-sm btn-sm-danger" onclick="AdminManager.eliminarCategoria(${c.id})">
                <i data-lucide="trash-2" width="11" height="11"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    if (tbodyMotivos) {
      tbodyMotivos.innerHTML = STORE.motivos.map(m => `
        <tr>
          <td><span class="badge badge-success"><span class="badge-dot"></span> ${m}</span></td>
          <td><strong>${STORE.reservas.filter(r => r.motivo === m).length}</strong></td>
          <td>
            <div class="action-btns">
              <button class="btn-sm btn-sm-edit" onclick="AdminManager.editarMotivo('${m}')">
                <i data-lucide="pencil" width="11" height="11"></i>
              </button>
              <button class="btn-sm btn-sm-danger" onclick="AdminManager.eliminarMotivo('${m}')">
                <i data-lucide="trash-2" width="11" height="11"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    if (window.lucide) lucide.createIcons();
  },

  abrirModalCategoria(categoriaId = null) {
    const modal = document.getElementById('categoriaModal');
    if (!modal) return;

    if (categoriaId) {
      const categoria = STORE.categorias.find(c => c.id === categoriaId);
      if (categoria) {
        document.getElementById('categoriaModalTitle').textContent = 'Editar Categoría';
        document.getElementById('categoriaId').value = categoria.id;
        document.getElementById('categoriaNombre').value = categoria.nombre;
        document.getElementById('categoriaDescripcion').value = categoria.descripcion;
      }
    } else {
      document.getElementById('categoriaModalTitle').textContent = 'Nueva Categoría';
      document.getElementById('categoriaId').value = '';
      document.getElementById('categoriaNombre').value = '';
      document.getElementById('categoriaDescripcion').value = '';
    }

    modal.classList.add('active');
  },

  cerrarModalCategoria() {
    const modal = document.getElementById('categoriaModal');
    if (modal) modal.classList.remove('active');
  },

  guardarCategoria() {
    const id = document.getElementById('categoriaId').value;
    const data = {
      nombre: document.getElementById('categoriaNombre').value,
      descripcion: document.getElementById('categoriaDescripcion').value,
      color: 'purple'
    };

    if (!data.nombre) {
      showToast('❌ El nombre es obligatorio', 'error');
      return;
    }

    if (id) {
      STORE.updateCategoria(id, data);
      showToast('✅ Categoría actualizada', 'success');
    } else {
      STORE.addCategoria(data);
      showToast('✅ Categoría creada', 'success');
    }

    this.cerrarModalCategoria();
    this.renderizarCategorias();
  },

  editarCategoria(id) {
    this.abrirModalCategoria(id);
  },

  eliminarCategoria(id) {
    const categoria = STORE.categorias.find(c => c.id === id);
    if (!categoria) return;

    if (confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) {
      STORE.deleteCategoria(id);
      showToast('🗑️ Categoría eliminada', 'error');
      this.renderizarCategorias();
    }
  },

  abrirModalMotivo(motivo = '') {
    const nuevoMotivo = prompt('Nombre del motivo:', motivo);
    if (nuevoMotivo && nuevoMotivo !== motivo) {
      if (motivo) {
        const index = STORE.motivos.indexOf(motivo);
        if (index !== -1) STORE.motivos[index] = nuevoMotivo;
      } else {
        STORE.addMotivo(nuevoMotivo);
      }
      STORE._save();
      showToast('✅ Motivo guardado', 'success');
      this.renderizarCategorias();
    }
  },

  editarMotivo(motivo) {
    this.abrirModalMotivo(motivo);
  },

  eliminarMotivo(motivo) {
    if (confirm(`¿Eliminar el motivo "${motivo}"?`)) {
      STORE.deleteMotivo(motivo);
      showToast('🗑️ Motivo eliminado', 'error');
      this.renderizarCategorias();
    }
  },

  // ============================================
  // MODALES
  // ============================================

  setupModals() {
    // Cerrar modales con Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      }
    });

    // Cerrar al hacer clic fuera
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', function(e) {
        if (e.target === this) this.classList.remove('active');
      });
    });
  }
};

// Exponer funciones globalmente para onclick
window.AdminManager = AdminManager;
window.openRecursoModal = (id) => AdminManager.abrirModalRecurso(id);
window.closeRecursoModal = () => AdminManager.cerrarModalRecurso();
window.guardarRecurso = () => AdminManager.guardarRecurso();
window.editarRecurso = (id) => AdminManager.editarRecurso(id);
window.eliminarRecurso = (id) => AdminManager.eliminarRecurso(id);

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  AdminManager.init();
});