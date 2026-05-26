// ============================================
// CALENDARIO.JS - Lógica del calendario semanal
// ============================================

const CalendarioManager = {
  currentWeekStart: null,
  horas: ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],

  /**
   * Inicializa el calendario
   */
  init() {
    this.currentWeekStart = getMondayOfCurrentWeek();
    this.renderizar();
    this.cargarFiltroRecursos();
  },

  /**
   * Cambia la semana actual
   */
  cambiarSemana(delta) {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + (delta * 7));
    this.renderizar();
  },

  /**
   * Vuelve a la semana actual
   */
  irAHoy() {
    this.currentWeekStart = getMondayOfCurrentWeek();
    this.renderizar();
    showToast('📅 Semana actual');
  },

  /**
   * Carga el filtro de recursos
   */
  cargarFiltroRecursos() {
    const select = document.getElementById('calendarResourceFilter');
    if (!select) return;

    select.innerHTML = `
      <option value="all">Todos los recursos</option>
      ${STORE.recursos.filter(r => r.activo).map(r => `
        <option value="${r.id}">${r.nombre}</option>
      `).join('')}
    `;
  },

  /**
   * Renderiza el calendario completo
   */
  renderizar() {
    this.renderizarHeader();
    this.renderizarGrid();
  },

  /**
   * Renderiza el encabezado con las fechas
   */
  renderizarHeader() {
    const weekRangeEl = document.getElementById('weekRange');
    const weekRangeDisplayEl = document.getElementById('weekRangeDisplay');
    if (!weekRangeEl) return;

    const endDate = new Date(this.currentWeekStart);
    endDate.setDate(endDate.getDate() + 4);

    const rangeText = formatWeekRange(this.currentWeekStart, endDate);
    weekRangeEl.textContent = rangeText;
    if (weekRangeDisplayEl) {
      weekRangeDisplayEl.textContent = rangeText;
    }
  },

  /**
   * Renderiza el grid del calendario
   */
  renderizarGrid() {
    const grid = document.getElementById('calendarGrid');
    if (!grid) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let html = '<div class="time-column">';
    this.horas.forEach(hora => {
      html += `<div class="time-slot-label">${hora}</div>`;
    });
    html += '</div>';

    // Columnas de días (Lunes a Viernes)
    for (let i = 0; i < 5; i++) {
      const day = new Date(this.currentWeekStart);
      day.setDate(day.getDate() + i);
      const isToday = day.getTime() === today.getTime();
      const dayName = day.toLocaleDateString('es-ES', { weekday: 'short' });
      const dayNumber = day.getDate();

      html += `
        <div class="day-column">
          <div class="day-header ${isToday ? 'today' : ''}">
            <span>${dayName}</span>
            <span class="day-number">${dayNumber}</span>
          </div>
      `;

      // Slots de hora
      this.horas.forEach(hora => {
        html += `<div class="time-slot" data-day="${i}" data-time="${hora}"></div>`;
      });

      html += '</div>';
    }

    grid.innerHTML = html;

    // Renderizar reservas
    this.renderizarReservas();
  },

  /**
   * Renderiza los bloques de reservas
   */
  renderizarReservas() {
    const filterId = document.getElementById('calendarResourceFilter')?.value || 'all';

    // Limpiar bloques anteriores
    document.querySelectorAll('.reservation-block').forEach(block => block.remove());

    // Obtener reservas de la semana actual
    const weekStart = new Date(this.currentWeekStart);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 4);

    const reservasSemana = STORE.reservas.filter(r => {
      const reservaDate = new Date(r.fecha + 'T00:00:00');
      return reservaDate >= weekStart && reservaDate <= weekEnd;
    });

    // Filtrar por recurso si es necesario
    const reservasFiltradas = filterId === 'all'
      ? reservasSemana
      : reservasSemana.filter(r => r.recursoId === parseInt(filterId));

    // Renderizar cada reserva
    reservasFiltradas.forEach(reserva => {
      const reservaDate = new Date(reserva.fecha + 'T00:00:00');
      const dayIndex = Math.floor((reservaDate - weekStart) / (1000 * 60 * 60 * 24));

      if (dayIndex < 0 || dayIndex > 4) return;

      const horaInicio = reserva.horaInicio;
      const horaFin = reserva.horaFin;
      const slotInicio = this.horas.indexOf(horaInicio.slice(0, 2) + ':00');
      const slotFin = this.horas.indexOf(horaFin.slice(0, 2) + ':00');

      if (slotInicio === -1) return;

      const slotsOcupados = slotFin !== -1 ? slotFin - slotInicio : 2;
      const top = slotInicio * 60;
      const height = slotsOcupados * 60;

      const dayColumn = document.querySelectorAll('.day-column')[dayIndex + 1];
      if (!dayColumn) return;

      const block = document.createElement('div');
      block.className = `reservation-block ${reserva.estado === 'aprobada' ? 'block-mine' : 'block-pending'}`;
      block.style.top = `${top}px`;
      block.style.height = `${height}px`;
      block.innerHTML = `
        <span class="block-title">${reserva.recursoNombre}</span>
        <span class="block-time">${reserva.horaInicio} – ${reserva.horaFin}</span>
      `;
      block.onclick = () => {
        showToast(`📋 Reserva #${reserva.id}: ${reserva.recursoNombre} - ${reserva.curso}`, 'info');
      };

      dayColumn.appendChild(block);
    });
  }
};

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
  CalendarioManager.init();
});