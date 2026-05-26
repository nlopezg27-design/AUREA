// ============================================
// CONTROLADOR DE DASHBOARD
// ============================================

class DashboardController {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.menuToggle = document.getElementById('menuToggle');
        this.overlay = document.getElementById('sidebarOverlay');
        this.logoutBtn = document.getElementById('logoutBtn');
        
        this.init();
    }

    init() {
        // Verificar autenticación
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        // Cargar componentes
        this.loadComponents();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Cargar datos del usuario
        this.loadUserData();
        
        // Configurar navegación
        this.setupNavigation();
    }

    /**
     * Cargar componentes HTML externos
     */
    async loadComponents() {
        try {
            // Cargar sidebar
            const sidebarResponse = await fetch('components/sidebar.html');
            const sidebarHTML = await sidebarResponse.text();
            document.getElementById('sidebar').innerHTML = sidebarHTML;
            
            // Cargar header
            const headerResponse = await fetch('components/header.html');
            const headerHTML = await headerResponse.text();
            document.getElementById('mainHeader').innerHTML = headerHTML;
            
            // Reinicializar referencias
            this.setupNavigation();
        } catch (error) {
            console.error('Error cargando componentes:', error);
        }
    }

    /**
     * Configurar eventos
     */
    setupEventListeners() {
        // Toggle del menú móvil
        this.menuToggle?.addEventListener('click', () => this.toggleSidebar());
        this.overlay?.addEventListener('click', () => this.toggleSidebar());
        
        // Logout
        this.logoutBtn?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleLogout();
        });
        
        // Cerrar sidebar en links (móvil)
        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    this.toggleSidebar(false);
                }
            });
        });
    }

    /**
     * Toggle sidebar en móvil
     */
    toggleSidebar(force) {
        const isOpen = this.sidebar.classList.contains('open');
        const newState = force !== undefined ? force : !isOpen;
        
        if (newState) {
            this.sidebar.classList.add('open');
            this.overlay.classList.add('open');
        } else {
            this.sidebar.classList.remove('open');
            this.overlay.classList.remove('open');
        }
    }

    /**
     * Cargar datos del usuario en la UI
     */
    loadUserData() {
        const user = auth.getCurrentUser();
        if (user) {
            // Actualizar nombre en sidebar
            const userNameElements = document.querySelectorAll('.user-name');
            userNameElements.forEach(el => {
                if (el) el.textContent = user.name;
            });
            
            // Actualizar rol
            const userRoleElements = document.querySelectorAll('.user-role');
            userRoleElements.forEach(el => {
                if (el) el.textContent = user.role === 'admin' ? 'Administrador' : 'Profesor';
            });
            
            // Actualizar avatar
            const avatarElements = document.querySelectorAll('.user-avatar');
            avatarElements.forEach(el => {
                if (el) el.textContent = user.name.charAt(0).toUpperCase();
            });
        }
    }

    /**
     * Configurar navegación
     */
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-item[data-route]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remover active de todos
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Agregar active al clickeado
                link.classList.add('active');
                
                // Navegar (por ahora solo consola)
                const route = link.getAttribute('data-route');
                console.log(`Navegando a: ${route}`);
                toast.info(`Navegando a ${route}`);
            });
        });
    }

    /**
     * Manejar cierre de sesión
     */
    handleLogout() {
        if (confirm('¿Está seguro de cerrar sesión?')) {
            toast.info('Cerrando sesión...');
            setTimeout(() => {
                auth.logout();
            }, 500);
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new DashboardController();
});