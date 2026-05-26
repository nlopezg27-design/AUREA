// ============================================
// AUTENTICACIÓN
// Manejo de sesión y credenciales
// ============================================

class AuthManager {
    constructor() {
        this.mockUsers = [
            {
                username: 'admin',
                password: 'admin123',
                name: 'Administrador',
                role: 'admin'
            },
            {
                username: 'profesor',
                password: 'profesor123',
                name: 'Juan Pérez',
                role: 'profesor'
            }
        ];
    }

    /**
     * Simula autenticación contra el backend
     */
    async login(username, password) {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const user = this.mockUsers.find(
            u => u.username === username && u.password === password
        );
        
        if (user) {
            // Guardar sesión
            const session = {
                username: user.username,
                name: user.name,
                role: user.role,
                token: 'mock-jwt-token-' + Date.now(),
                loginTime: new Date().toISOString()
            };
            
            Storage.set('session', session);
            return { success: true, user: session };
        }
        
        return { success: false, message: 'Credenciales inválidas' };
    }

    /**
     * Cerrar sesión
     */
    logout() {
        Storage.remove('session');
        window.location.href = 'login.html';
    }

    /**
     * Verificar si hay sesión activa
     */
    isAuthenticated() {
        const session = Storage.get('session');
        return session !== null;
    }

    /**
     * Obtener datos del usuario actual
     */
    getCurrentUser() {
        return Storage.get('session');
    }
}

const auth = new AuthManager();