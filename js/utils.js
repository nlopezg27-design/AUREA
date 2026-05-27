// ============================================
// UTILS.JS - Utilidades globales
// ============================================

// ============================================
// GESTIÓN DE SESIÓN
// ============================================

const Session = {
  /**
   * Guarda la sesión del usuario en localStorage
   * @param {Object} user - Datos del usuario { username, name, role }
   */
  login(user) {
    const session = {
      username: user.username,
      name: user.name,
      role: user.role,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem('aurea_session', JSON.stringify(session));
  },

  /**
   * Cierra sesión eliminando los datos de localStorage
   */
  logout() {
    localStorage.removeItem('aurea_session');
  },

  /**
   * Verifica si hay sesión activa
   * @returns {boolean}
   */
  isAuthenticated() {
    return localStorage.getItem('aurea_session') !== null;
  },

  /**
   * Obtiene los datos del usuario actual
   * @returns {Object|null}
   */
  getUser() {
    const data = localStorage.getItem('aurea_session');
    return data ? JSON.parse(data) : null;
  }
};

// Exponer globalmente
window.Session = Session;

/**
 * Muestra un toast de notificación
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo: 'info', 'success', 'error', 'warning'
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) {
    console.warn('Toast container no encontrado');
    return;
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  // Activar animación
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Eliminar después de 3 segundos
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/**
 * Cierra sesión y redirige al login
 */
function logout() {
  if (confirm('¿Está seguro de que desea cerrar sesión?')) {
    // Limpiar sesión del localStorage
    Session.logout();
    
    // Mostrar mensaje
    showToast('Sesión cerrada exitosamente', 'success');
    
    // Redirigir al login después de una breve pausa
    setTimeout(() => {
      const loginUrl = window.location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
      window.location.href = loginUrl;
    }, 500);
  }
}

/**
 * Protege una página - redirige a login si no hay sesión
 * Llamar al inicio de cada página protegida
 */
function requireAuth() {
  if (!Session.isAuthenticated()) {
    const loginUrl = window.location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
    window.location.href = loginUrl;
    return false;
  }
  return true;
}

/**
 * Formatea una fecha ISO a formato legible
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatDate(dateString) {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString + 'T00:00:00').toLocaleDateString('es-ES', options);
}

/**
 * Formatea una hora (HH:MM:SS -> HH:MM)
 * @param {string} timeString - Hora en formato HH:MM:SS
 * @returns {string} Hora formateada
 */
function formatTime(timeString) {
  if (!timeString) return '';
  return timeString.slice(0, 5);
}

/**
 * Obtiene un parámetro de la URL
 * @param {string} param - Nombre del parámetro
 * @returns {string|null} Valor del parámetro
 */
function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

/**
 * Genera un ID único
 * @returns {string} ID único
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Obtiene la fecha actual en formato YYYY-MM-DD
 * @returns {string} Fecha actual
 */
function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Obtiene el primer día de la semana actual (lunes)
 * @returns {Date} Fecha del lunes
 */
function getMondayOfCurrentWeek() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/**
 * Formatea un rango de fechas para mostrar
 * @param {Date} start - Fecha inicial
 * @param {Date} end - Fecha final
 * @returns {string} Rango formateado
 */
function formatWeekRange(start, end) {
  const options = { day: 'numeric', month: 'short' };
  const startStr = start.toLocaleDateString('es-ES', options);
  const endStr = end.toLocaleDateString('es-ES', { ...options, year: 'numeric' });
  return `${startStr} – ${endStr}`;
}

/**
 * Capitaliza la primera letra de un string
 * @param {string} str - String a capitalizar
 * @returns {string} String capitalizado
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Verifica si un elemento está en el viewport
 * @param {HTMLElement} el - Elemento a verificar
 * @returns {boolean} true si está visible
 */
function isInViewport(el) {
  const rect = el.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Debounce para optimizar eventos
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 * @returns {Function} Función con debounce
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}