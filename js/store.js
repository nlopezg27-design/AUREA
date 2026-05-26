// ============================================
// STORE.JS - Datos mock con persistencia local
// ============================================

const STORE = {
  // Inicializar desde localStorage o usar datos por defecto
  _init() {
    const saved = localStorage.getItem('aurea_store');
    if (saved) {
      const data = JSON.parse(saved);
      this.recursos = data.recursos || this._defaultRecursos();
      this.reservas = data.reservas || this._defaultReservas();
      this.categorias = data.categorias || this._defaultCategorias();
      this.motivos = data.motivos || this._defaultMotivos();
      this.catedraticos = data.catedraticos || this._defaultCatedraticos();
    } else {
      this.recursos = this._defaultRecursos();
      this.reservas = this._defaultReservas();
      this.categorias = this._defaultCategorias();
      this.motivos = this._defaultMotivos();
      this.catedraticos = this._defaultCatedraticos();
      this._save();
    }
  },

  // Guardar en localStorage
  _save() {
    const data = {
      recursos: this.recursos,
      reservas: this.reservas,
      categorias: this.categorias,
      motivos: this.motivos,
      catedraticos: this.catedraticos
    };
    localStorage.setItem('aurea_store', JSON.stringify(data));
  },

  // ============================================
  // DATOS POR DEFECTO
  // ============================================

  _defaultRecursos() {
    return [
      {
        id: 1,
        nombre: 'Lab. Química 104',
        categoria: 'laboratorio',
        capacidad: '25 personas',
        ubicacion: 'Edificio B, 2do piso',
        descripcion: 'Equipado con material de vidrio, mecheros Bunsen y reactivos básicos para prácticas de química general.',
        imagen: 'variant-1',
        activo: true
      },
      {
        id: 2,
        nombre: 'Auditorio Magna',
        categoria: 'auditorio',
        capacidad: '120 personas',
        ubicacion: 'Edificio A, Planta baja',
        descripcion: 'Auditorio principal con sistema de sonido envolvente y proyección 4K de última generación.',
        imagen: 'variant-2',
        activo: true
      },
      {
        id: 3,
        nombre: 'Proyector 4K Epson',
        categoria: 'equipo',
        capacidad: '1 unidad',
        ubicacion: 'Almacén TI',
        descripcion: 'Proyector portátil 4K con conexión HDMI/USB-C, ideal para presentaciones académicas.',
        imagen: 'variant-3',
        activo: true
      },
      {
        id: 4,
        nombre: 'Lab. Física 201',
        categoria: 'laboratorio',
        capacidad: '20 personas',
        ubicacion: 'Edificio C, 1er piso',
        descripcion: 'Laboratorio con osciloscopios digitales, generadores de señal y kits de mecánica experimental.',
        imagen: 'variant-1',
        activo: true
      },
      {
        id: 5,
        nombre: 'Sala de Conferencias B',
        categoria: 'auditorio',
        capacidad: '40 personas',
        ubicacion: 'Edificio B, 3er piso',
        descripcion: 'Sala equipada con sistema de videoconferencia profesional y pizarra digital interactiva.',
        imagen: 'variant-2',
        activo: true
      },
      {
        id: 6,
        nombre: 'Microscopio Digital',
        categoria: 'equipo',
        capacidad: '3 unidades',
        ubicacion: 'Lab. Biología',
        descripcion: 'Microscopio binocular con cámara digital integrada de 10MP para captura de muestras.',
        imagen: 'variant-3',
        activo: false
      },
      {
        id: 7,
        nombre: 'Lab. Informática 301',
        categoria: 'laboratorio',
        capacidad: '30 personas',
        ubicacion: 'Edificio D, 3er piso',
        descripcion: 'Laboratorio con 30 computadoras i7, software especializado y proyector interactivo.',
        imagen: 'variant-1',
        activo: true
      },
      {
        id: 8,
        nombre: 'Cámara Profesional Canon',
        categoria: 'equipo',
        capacidad: '2 unidades',
        ubicacion: 'Departamento Audiovisual',
        descripcion: 'Cámara réflex digital Canon EOS con lentes intercambiables y estabilizador.',
        imagen: 'variant-3',
        activo: true
      }
    ];
  },

  _defaultReservas() {
    return [
      {
        id: 1045,
        recursoId: 1,
        recursoNombre: 'Lab. Química 104',
        curso: 'Química Orgánica I',
        motivo: 'Clase regular',
        fecha: '2026-05-20',
        horaInicio: '10:00',
        horaFin: '11:30',
        estado: 'pendiente',
        usuario: 'Dra. Carmen Ruiz',
        comentarios: 'Necesito los mecheros configurados'
      },
      {
        id: 1044,
        recursoId: 2,
        recursoNombre: 'Auditorio Magna',
        curso: 'Bioquímica Avanzada',
        motivo: 'Conferencia',
        fecha: '2026-05-21',
        horaInicio: '08:00',
        horaFin: '10:00',
        estado: 'aprobada',
        usuario: 'Dr. José López',
        comentarios: 'Conferencia magistral invitado internacional'
      },
      {
        id: 1043,
        recursoId: 3,
        recursoNombre: 'Proyector 4K Epson',
        curso: 'Farmacología',
        motivo: 'Examen',
        fecha: '2026-05-19',
        horaInicio: '14:00',
        horaFin: '16:00',
        estado: 'cancelada',
        usuario: 'Dra. María García',
        comentarios: 'Examen parcial'
      },
      {
        id: 1042,
        recursoId: 4,
        recursoNombre: 'Lab. Física 201',
        curso: 'Física Experimental',
        motivo: 'Práctica de laboratorio',
        fecha: '2026-05-20',
        horaInicio: '08:00',
        horaFin: '10:00',
        estado: 'aprobada',
        usuario: 'Dra. Carmen Ruiz',
        comentarios: 'Práctica de osciloscopios'
      },
      {
        id: 1041,
        recursoId: 5,
        recursoNombre: 'Sala de Conferencias B',
        curso: 'Química Orgánica I',
        motivo: 'Tutoría',
        fecha: '2026-05-22',
        horaInicio: '15:00',
        horaFin: '17:00',
        estado: 'pendiente',
        usuario: 'Dr. José López',
        comentarios: 'Sesión de tutoría grupal'
      }
    ];
  },

  _defaultCategorias() {
    return [
      { id: 1, nombre: 'Laboratorio', descripcion: 'Espacios de práctica científica', color: 'purple' },
      { id: 2, nombre: 'Auditorio', descripcion: 'Salones para conferencias', color: 'info' },
      { id: 3, nombre: 'Equipo', descripcion: 'Equipos audiovisuales y tecnológicos', color: 'warning' }
    ];
  },

  _defaultMotivos() {
    return [
      'Clase regular',
      'Práctica de laboratorio',
      'Examen',
      'Tutoría',
      'Conferencia',
      'Asesoría',
      'Taller',
      'Otro'
    ];
  },

  _defaultCatedraticos() {
    return [
      {
        id: 1,
        nombre: 'Dra. Carmen Ruiz',
        email: 'carmen.ruiz@universidad.edu',
        googleId: 'g-usr-001',
        fechaRegistro: '2026-05-05',
        activo: true,
        color: '#008080'
      },
      {
        id: 2,
        nombre: 'Dr. José López',
        email: 'jose.lopez@universidad.edu',
        googleId: 'g-usr-002',
        fechaRegistro: '2026-05-06',
        activo: true,
        color: '#7c3aed'
      },
      {
        id: 3,
        nombre: 'Dra. María García',
        email: 'maria.garcia@universidad.edu',
        googleId: 'g-usr-003',
        fechaRegistro: '2026-05-08',
        activo: false,
        color: '#db2777'
      }
    ];
  },

  // ============================================
  // MÉTODOS HELPER
  // ============================================

  getRecursoById(id) {
    return this.recursos.find(r => r.id === parseInt(id));
  },

  getReservasByRecurso(recursoId) {
    return this.reservas.filter(r => r.recursoId === parseInt(recursoId));
  },

  getReservasByFecha(fecha) {
    return this.reservas.filter(r => r.fecha === fecha);
  },

  getCatedraticoById(id) {
    return this.catedraticos.find(c => c.id === parseInt(id));
  },

  // ============================================
  // CRUD RECURSOS
  // ============================================

  addRecurso(recurso) {
    const newId = Math.max(...this.recursos.map(r => r.id), 0) + 1;
    recurso.id = newId;
    recurso.activo = true;
    recurso.imagen = 'variant-' + ((newId % 3) + 1);
    this.recursos.push(recurso);
    this._save();
    return recurso;
  },

  updateRecurso(id, data) {
    const index = this.recursos.findIndex(r => r.id === parseInt(id));
    if (index !== -1) {
      this.recursos[index] = { ...this.recursos[index], ...data };
      this._save();
      return this.recursos[index];
    }
    return null;
  },

  deleteRecurso(id) {
    const index = this.recursos.findIndex(r => r.id === parseInt(id));
    if (index !== -1) {
      this.recursos.splice(index, 1);
      this._save();
      return true;
    }
    return false;
  },

  toggleRecurso(id) {
    const recurso = this.getRecursoById(id);
    if (recurso) {
      recurso.activo = !recurso.activo;
      this._save();
      return recurso;
    }
    return null;
  },

  // ============================================
  // CRUD RESERVAS
  // ============================================

  addReserva(reserva) {
    const newId = Math.max(...this.reservas.map(r => r.id), 1000) + 1;
    reserva.id = newId;
    reserva.estado = 'pendiente';
    this.reservas.unshift(reserva);
    this._save();
    return reserva;
  },

  updateReservaEstado(id, estado) {
    const reserva = this.reservas.find(r => r.id === parseInt(id));
    if (reserva) {
      reserva.estado = estado;
      this._save();
      return reserva;
    }
    return null;
  },

  cancelReserva(id) {
    return this.updateReservaEstado(id, 'cancelada');
  },

  deleteReserva(id) {
    const index = this.reservas.findIndex(r => r.id === parseInt(id));
    if (index !== -1) {
      this.reservas.splice(index, 1);
      this._save();
      return true;
    }
    return false;
  },

  // ============================================
  // CRUD CATEDRÁTICOS
  // ============================================

  addCatedratico(catedratico) {
    const newId = Math.max(...this.catedraticos.map(c => c.id), 0) + 1;
    catedratico.id = newId;
    catedratico.activo = true;
    catedratico.fechaRegistro = getTodayDate();
    catedratico.googleId = 'g-usr-' + String(newId).padStart(3, '0');
    catedratico.color = '#' + Math.floor(Math.random()*16777215).toString(16);
    this.catedraticos.push(catedratico);
    this._save();
    return catedratico;
  },

  toggleCatedratico(id) {
    const catedratico = this.getCatedraticoById(id);
    if (catedratico) {
      catedratico.activo = !catedratico.activo;
      this._save();
      return catedratico;
    }
    return null;
  },

  // ============================================
  // CRUD CATEGORÍAS
  // ============================================

  addCategoria(categoria) {
    const newId = Math.max(...this.categorias.map(c => c.id), 0) + 1;
    categoria.id = newId;
    this.categorias.push(categoria);
    this._save();
    return categoria;
  },

  updateCategoria(id, data) {
    const index = this.categorias.findIndex(c => c.id === parseInt(id));
    if (index !== -1) {
      this.categorias[index] = { ...this.categorias[index], ...data };
      this._save();
      return this.categorias[index];
    }
    return null;
  },

  deleteCategoria(id) {
    const index = this.categorias.findIndex(c => c.id === parseInt(id));
    if (index !== -1) {
      this.categorias.splice(index, 1);
      this._save();
      return true;
    }
    return false;
  },

  // ============================================
  // CRUD MOTIVOS
  // ============================================

  addMotivo(motivo) {
    this.motivos.push(motivo);
    this._save();
    return motivo;
  },

  deleteMotivo(motivo) {
    const index = this.motivos.indexOf(motivo);
    if (index !== -1) {
      this.motivos.splice(index, 1);
      this._save();
      return true;
    }
    return false;
  },

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  getStats() {
    return {
      totalRecursos: this.recursos.length,
      recursosActivos: this.recursos.filter(r => r.activo).length,
      totalReservas: this.reservas.length,
      reservasPendientes: this.reservas.filter(r => r.estado === 'pendiente').length,
      reservasAprobadas: this.reservas.filter(r => r.estado === 'aprobada').length,
      reservasCanceladas: this.reservas.filter(r => r.estado === 'cancelada').length,
      totalCatedraticos: this.catedraticos.length,
      catedraticosActivos: this.catedraticos.filter(c => c.activo).length,
      conflictos: 0
    };
  },

  // ============================================
  // REINICIAR DATOS
  // ============================================

  reset() {
    localStorage.removeItem('aurea_store');
    this.recursos = this._defaultRecursos();
    this.reservas = this._defaultReservas();
    this.categorias = this._defaultCategorias();
    this.motivos = this._defaultMotivos();
    this.catedraticos = this._defaultCatedraticos();
    this._save();
  }
};

// Inicializar store
STORE._init();

// Exponer globalmente
window.STORE = STORE;