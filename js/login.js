// ============================================
// CONTROLADOR DE LOGIN
// ============================================

class LoginController {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.togglePasswordBtn = document.getElementById('togglePassword');
        this.submitBtn = document.getElementById('submitBtn');
        this.rememberCheckbox = document.getElementById('remember');
        
        this.init();
    }

    init() {
        // Eventos
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.togglePasswordBtn.addEventListener('click', () => this.togglePasswordVisibility());
        
        // Cargar credenciales guardadas
        this.loadRememberedCredentials();
        
        // Redireccionar si ya está autenticado
        if (auth.isAuthenticated()) {
            window.location.href = 'index.html';
        }
    }

    /**
     * Mostrar/ocultar contraseña
     */
    togglePasswordVisibility() {
        const type = this.passwordInput.type === 'password' ? 'text' : 'password';
        this.passwordInput.type = type;
        
        // Cambiar ícono
        const icon = this.togglePasswordBtn.querySelector('i');
        if (icon) {
            icon.textContent = type === 'password' ? '👁️' : '👁️‍🗨️';
        }
    }

    /**
     * Validar formulario
     */
    validateForm() {
        let isValid = true;
        const errors = [];
        
        // Reset errores
        [this.usernameInput, this.passwordInput].forEach(input => {
            input.classList.remove('error');
        });
        
        // Validar usuario
        if (!Validators.isNotEmpty(this.usernameInput.value)) {
            this.usernameInput.classList.add('error');
            errors.push('El usuario es requerido');
            isValid = false;
        }
        
        // Validar contraseña
        if (!Validators.isNotEmpty(this.passwordInput.value)) {
            this.passwordInput.classList.add('error');
            errors.push('La contraseña es requerida');
            isValid = false;
        } else if (!Validators.isMinLength(this.passwordInput.value, 6)) {
            this.passwordInput.classList.add('error');
            errors.push('La contraseña debe tener al menos 6 caracteres');
            isValid = false;
        }
        
        if (!isValid) {
            errors.forEach(error => toast.error(error));
        }
        
        return isValid;
    }

    /**
     * Manejar envío del formulario
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) return;
        
        // Mostrar estado de carga
        this.submitBtn.classList.add('loading');
        this.submitBtn.disabled = true;
        
        try {
            const result = await auth.login(
                this.usernameInput.value,
                this.passwordInput.value
            );
            
            if (result.success) {
                // Guardar credenciales si "Recordarme" está marcado
                if (this.rememberCheckbox.checked) {
                    Storage.set('rememberedUser', this.usernameInput.value);
                } else {
                    Storage.remove('rememberedUser');
                }
                
                toast.success('¡Inicio de sesión exitoso!');
                
                // Redireccionar al dashboard
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 500);
            } else {
                toast.error(result.message || 'Error al iniciar sesión');
            }
        } catch (error) {
            toast.error('Error de conexión. Intente nuevamente.');
            console.error('Login error:', error);
        } finally {
            // Restaurar botón
            this.submitBtn.classList.remove('loading');
            this.submitBtn.disabled = false;
        }
    }

    /**
     * Cargar credenciales recordadas
     */
    loadRememberedCredentials() {
        const rememberedUser = Storage.get('rememberedUser');
        if (rememberedUser) {
            this.usernameInput.value = rememberedUser;
            this.rememberCheckbox.checked = true;
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new LoginController();
});