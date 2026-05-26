// ============================================
// ROUTER
// Sistema de navegación sin recarga
// ============================================

class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        
        // Escuchar cambios de hash
        window.addEventListener('hashchange', () => this.handleRoute());
    }

    /**
     * Registrar una ruta
     */
    addRoute(path, callback) {
        this.routes.set(path, callback);
        return this;
    }

    /**
     * Navegar a una ruta
     */
    navigate(path) {
        window.location.hash = path;
    }

    /**
     * Manejar cambio de ruta
     */
    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        const callback = this.routes.get(hash);
        
        if (callback) {
            this.currentRoute = hash;
            callback();
        } else {
            console.warn(`Ruta no encontrada: ${hash}`);
        }
    }

    /**
     * Iniciar el router
     */
    init() {
        this.handleRoute();
    }
}

// Instancia global
const router = new Router();