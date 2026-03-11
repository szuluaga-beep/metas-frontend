import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="container" [class.right-panel-active]="isRightPanelActive" id="container">
        <!-- Sign Up Container -->
        <div class="form-container sign-up-container">
          <form (ngSubmit)="onRegister()">
            <h1>Crear Cuenta</h1>
            <div class="social-container">
              <a href="#" class="social"><span class="icon">f</span></a>
              <a href="#" class="social"><span class="icon">G+</span></a>
              <a href="#" class="social"><span class="icon">in</span></a>
            </div>
            <span>o usa tu email para registrarte</span>
            <input
              type="text"
              placeholder="Nombre"
              [(ngModel)]="registerData.name"
              name="name"
              required
              [class.input-error]="isRegisterSubmitted && !registerData.name"
            />
            <span *ngIf="isRegisterSubmitted && !registerData.name" class="field-error"
              >Este campo es requerido</span
            >

            <input
              type="email"
              placeholder="Email"
              [(ngModel)]="registerData.email"
              name="email"
              required
              [class.input-error]="isRegisterSubmitted && (!registerData.email || emailErrorMsg)"
            />
            <span
              *ngIf="isRegisterSubmitted && (!registerData.email || emailErrorMsg)"
              class="field-error"
            >
              {{ !registerData.email ? 'Este campo es requerido' : emailErrorMsg }}
            </span>

            <div class="password-wrapper">
              <input
                [type]="showPassword ? 'text' : 'password'"
                placeholder="Contraseña"
                [(ngModel)]="registerData.password"
                name="password"
                required
                [class.input-error]="
                  isRegisterSubmitted && (!registerData.password || passwordErrorMsg)
                "
              />
              <button type="button" class="toggle-btn" (click)="togglePassword()">
                <ng-container *ngIf="showPassword">👁️</ng-container>
                <ng-container *ngIf="!showPassword">👁️‍🗨️</ng-container>
              </button>
            </div>
            <span
              *ngIf="isRegisterSubmitted && (!registerData.password || passwordErrorMsg)"
              class="field-error"
            >
              {{ !registerData.password ? 'Este campo es requerido' : passwordErrorMsg }}
            </span>
            <button type="submit">Registrarse</button>
            <p *ngIf="registerError" class="error-msg">{{ registerError }}</p>
          </form>
        </div>

        <!-- Sign In Container -->
        <div class="form-container sign-in-container">
          <!-- Normal Login Form -->
          <form *ngIf="!showForgotPassword" (ngSubmit)="onLogin()">
            <h1>Iniciar Sesión</h1>
            <div class="social-container">
              <a href="#" class="social"><span class="icon">f</span></a>
              <a href="#" class="social"><span class="icon">G+</span></a>
              <a href="#" class="social"><span class="icon">in</span></a>
            </div>
            <span>o usa tu cuenta</span>
            <input
              type="email"
              placeholder="Email"
              [(ngModel)]="loginData.email"
              name="email"
              required
              [class.input-error]="isLoginSubmitted && !loginData.email"
            />
            <span *ngIf="isLoginSubmitted && !loginData.email" class="field-error"
              >Este campo es requerido</span
            >

            <div class="password-wrapper">
              <input
                [type]="showPassword ? 'text' : 'password'"
                placeholder="Contraseña"
                [(ngModel)]="loginData.password"
                name="password"
                required
                [class.input-error]="isLoginSubmitted && !loginData.password"
              />
              <button type="button" class="toggle-btn" (click)="togglePassword()">
                <ng-container *ngIf="showPassword">👁️</ng-container>
                <ng-container *ngIf="!showPassword">👁️‍🗨️</ng-container>
              </button>
            </div>
            <span *ngIf="isLoginSubmitted && !loginData.password" class="field-error"
              >Este campo es requerido</span
            >
            <a href="javascript:void(0)" (click)="toggleRecovery(true)"
              >¿Olvidaste tu contraseña?</a
            >
            <button type="submit">Ingresar</button>
            <p *ngIf="loginError" class="error-msg">{{ loginError }}</p>
          </form>

          <!-- Forgot Password Step 1: Email Form -->
          <form *ngIf="showForgotPassword && !isRecoveryStep2" (ngSubmit)="onForgotPassword()">
            <h1>Recuperar Clave</h1>
            <span>Ingresa tu email para verificar tu cuenta</span>
            <input
              type="email"
              placeholder="Tu Email"
              [(ngModel)]="recoveryEmail"
              name="recoveryEmail"
              required
              [class.input-error]="isRecoverySubmitted && !recoveryEmail"
            />
            <span *ngIf="isRecoverySubmitted && !recoveryEmail" class="field-error"
              >Este campo es requerido</span
            >

            <button type="submit">Verificar Email</button>
            <a href="javascript:void(0)" (click)="toggleRecovery(false)">Volver al Login</a>
            <p *ngIf="recoveryError" class="error-msg">{{ recoveryError }}</p>
          </form>

          <!-- Forgot Password Step 2: Code and New Password Form -->
          <form *ngIf="showForgotPassword && isRecoveryStep2" (ngSubmit)="onResetPassword()">
            <h1>Verificar Código</h1>
            <span>Ingresa el código enviado a tu correo</span>

            <input
              type="text"
              placeholder="Código de 6 dígitos"
              [(ngModel)]="recoveryCode"
              name="recoveryCode"
              required
              maxlength="6"
              [class.input-error]="isRecoverySubmitted && !recoveryCode"
            />
            <span *ngIf="isRecoverySubmitted && !recoveryCode" class="field-error"
              >El código es requerido</span
            >

            <div class="password-wrapper">
              <input
                [type]="showPassword ? 'text' : 'password'"
                placeholder="Nueva Contraseña"
                [(ngModel)]="newPassword"
                name="newPassword"
                required
                [class.input-error]="
                  isRecoverySubmitted && (!newPassword || recoveryPasswordErrorMsg)
                "
              />
              <button type="button" class="toggle-btn" (click)="togglePassword()">
                <ng-container *ngIf="showPassword">👁️</ng-container>
                <ng-container *ngIf="!showPassword">👁️‍🗨️</ng-container>
              </button>
            </div>
            <span
              *ngIf="isRecoverySubmitted && (!newPassword || recoveryPasswordErrorMsg)"
              class="field-error"
            >
              {{ !newPassword ? 'Este campo es requerido' : recoveryPasswordErrorMsg }}
            </span>

            <button type="submit" *ngIf="!recoverySuccess">Confirmar Cambio</button>
            <p *ngIf="recoverySuccess" class="success-msg">{{ recoverySuccess }}</p>
            <p *ngIf="recoveryError" class="error-msg">{{ recoveryError }}</p>
            <a href="javascript:void(0)" (click)="toggleRecovery(true)">Volver</a>
          </form>
        </div>

        <!-- Overlay Container -->
        <div class="overlay-container">
          <div class="overlay">
            <div class="overlay-panel overlay-left">
              <h1>¡Bienvenido de nuevo!</h1>
              <p>Para mantenerte conectado, por favor inicia sesión con tu información personal</p>
              <button class="ghost" (click)="togglePanel(false)">Ingresar</button>
            </div>
            <div class="overlay-panel overlay-right">
              <h1>¡Hola, Amigo!</h1>
              <p>Ingresa tus datos personales y comienza tu viaje con nosotros</p>
              <button class="ghost" (click)="togglePanel(true)">Registrarse</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      @import url('https://fonts.googleapis.com/css?family=Montserrat:400,800');

      :host {
        display: block;
        font-family: 'Montserrat', sans-serif;
      }

      .login-page {
        background: #f6f5f7;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        height: 100vh;
        background-image: url('https://images.unsplash.com/photo-1500993855538-c6a99f437aa7?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=750&q=80');
        background-size: cover;
        background-position: center;
      }

      h1 {
        font-weight: bold;
        margin: 0;
        color: #fff;
      }

      .overlay-panel h1 {
        color: #fff;
      }

      p {
        font-size: 14px;
        font-weight: 100;
        line-height: 20px;
        letter-spacing: 0.5px;
        margin: 20px 0 30px;
        color: #fff;
      }

      span {
        font-size: 12px;
        color: #eee;
      }

      a {
        color: #faf3ff;
        font-size: 14px;
        text-decoration: none;
        margin: 15px 0;
      }

      .container {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 10px;
        box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
        position: relative;
        overflow: hidden;
        width: 768px;
        max-width: 100%;
        min-height: 480px;
      }

      .form-container form {
        background: transparent;
        display: flex;
        flex-direction: column;
        padding: 0 50px;
        height: 100%;
        justify-content: center;
        align-items: center;
        text-align: center;
      }

      .social-container {
        margin: 20px 0;
      }

      .social-container a {
        border: 1px solid #ddd;
        border-radius: 50%;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        margin: 0 5px;
        height: 40px;
        width: 40px;
        color: #fff;
      }

      .form-container input {
        background: transparent;
        border: none;
        border-bottom: 1px solid #fff;
        padding: 12px 0;
        margin: 8px 0;
        width: 100%;
        color: #fff;
        text-align: center;
        outline: none;
      }

      .form-container input::placeholder {
        color: #ddd;
      }

      /* Password Wrapper Logic */
      .password-wrapper {
        position: relative;
        width: 100%;
        margin: 8px 0;
      }

      .password-wrapper input {
        margin: 0;
        padding-right: 40px;
      }

      .toggle-btn {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
        margin: 0 !important;
        color: #eee !important;
        cursor: pointer;
        width: auto !important;
        height: auto !important;
        min-width: unset;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
      }

      .toggle-btn:hover {
        color: #ff4b2b !important;
      }

      button {
        border-radius: 20px;
        border: 1px solid #ff4b2b;
        background: #ff4b2b;
        color: #fff;
        font-size: 12px;
        font-weight: bold;
        padding: 12px 45px;
        letter-spacing: 1px;
        text-transform: uppercase;
        transition: transform 80ms ease-in;
        cursor: pointer;
        margin-top: 10px;
      }

      button:active {
        transform: scale(0.95);
      }

      button:focus {
        outline: none;
      }

      button.ghost {
        background: transparent;
        border-color: #fff;
        color: #fff;
      }

      .form-container {
        position: absolute;
        top: 0;
        height: 100%;
        transition: all 0.6s ease-in-out;
      }

      .sign-in-container {
        left: 0;
        width: 50%;
        z-index: 2;
        transition: all 0.6s ease-in-out;
      }

      .sign-up-container {
        left: 0;
        width: 50%;
        z-index: 1;
        opacity: 0;
      }

      .overlay-container {
        position: absolute;
        top: 0;
        left: 50%;
        width: 50%;
        height: 100%;
        overflow: hidden;
        transition: transform 0.6s ease-in-out;
        z-index: 100;
      }

      .overlay {
        background: #ff4b2b;
        background: linear-gradient(to right, #ff4b2b, #ff416c);
        background-repeat: no-repeat;
        background-size: cover;
        background-position: 0 0;
        color: #fff;
        position: absolute;
        left: -100%;
        height: 100%;
        width: 200%;
        transform: translateX(0);
        transition: transform 0.6s ease-in-out;
      }

      .overlay-panel {
        position: absolute;
        top: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100%;
        width: 50%;
        text-align: center;
        transform: translateX(0);
        transition: transform 0.6s ease-in-out;
      }

      .overlay-right {
        right: 0;
        transform: translateX(0);
      }

      .overlay-left {
        transform: translateX(-20%);
      }

      /* Animation Logic */
      .container.right-panel-active .sign-in-container {
        transform: translateX(100%);
        opacity: 0;
        z-index: 1;
      }

      .container.right-panel-active .overlay-container {
        transform: translateX(-100%);
      }

      .container.right-panel-active .sign-up-container {
        transform: translateX(100%);
        opacity: 1;
        z-index: 5;
      }

      .container.right-panel-active .overlay {
        transform: translateX(50%);
      }

      .container.right-panel-active .overlay-left {
        transform: translateX(0);
      }

      .container.right-panel-active .overlay-right {
        transform: translateX(20%);
      }

      .error-msg {
        color: #fff;
        background-color: rgba(220, 53, 69, 0.8); /* Bootstrap danger color with opacity */
        padding: 10px 15px;
        border-radius: 4px;
        font-size: 0.9rem;
        margin-top: 15px;
        font-weight: 500;
        width: 100%;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        animation: shake 0.5s ease-in-out;
      }

      @keyframes shake {
        0%,
        100% {
          transform: translateX(0);
        }
        10%,
        30%,
        50%,
        70%,
        90% {
          transform: translateX(-5px);
        }
        20%,
        40%,
        60%,
        80% {
          transform: translateX(5px);
        }
      }

      .input-error {
        border-bottom: 2px solid #dc3545 !important;
      }

      .field-error {
        color: #fff;
        background-color: rgba(220, 53, 69, 0.8);
        font-size: 10px;
        align-self: flex-start;
        margin-top: -5px;
        margin-bottom: 5px;
        width: 100%;
        border-radius: 4px;
        padding: 2px 5px;
        text-align: left;
      }

      .success-msg {
        color: #fff;
        background-color: rgba(40, 167, 69, 0.8);
        padding: 10px 15px;
        border-radius: 4px;
        font-size: 0.9rem;
        margin-top: 15px;
        font-weight: 500;
        width: 100%;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }
    `,
  ],
})
export class LoginComponent {
  isRightPanelActive = false;
  showPassword = false;
  isRegisterSubmitted = false;
  isLoginSubmitted = false;

  // Recovery Flow State
  showForgotPassword = false;
  isRecoveryStep2 = false;
  recoveryEmail = '';
  recoveryCode = ''; // New OTP field
  newPassword = '';
  recoveryError = '';
  recoverySuccess = '';
  isRecoverySubmitted = false;

  loginData = {
    email: '',
    password: '',
  };

  registerData = {
    name: '',
    email: '',
    password: '',
  };

  loginError = '';
  registerError = '';
  emailErrorMsg = '';
  passwordErrorMsg = '';
  recoveryPasswordErrorMsg = '';

  // Regex Patterns
  private emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  private passwordPattern =
    /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  togglePanel(isSignUp: boolean) {
    this.isRightPanelActive = isSignUp;
    this.showForgotPassword = false; // Reset recovery state when switching panels
    this.isRecoveryStep2 = false;
    this.loginError = '';
    this.registerError = '';
    this.emailErrorMsg = '';
    this.passwordErrorMsg = '';
    this.isRegisterSubmitted = false;
    this.isLoginSubmitted = false;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // Recovery Flow Methods
  toggleRecovery(show: boolean) {
    this.showForgotPassword = show;
    this.isRecoveryStep2 = false;
    this.recoveryEmail = '';
    this.recoveryCode = '';
    this.newPassword = '';
    this.recoveryError = '';
    this.recoverySuccess = '';
    this.recoveryPasswordErrorMsg = '';
    this.isRecoverySubmitted = false;
    this.loginError = '';
  }

  onForgotPassword() {
    this.isRecoverySubmitted = true;
    this.recoveryError = '';
    this.recoverySuccess = '';

    if (!this.recoveryEmail) {
      this.recoveryError = 'El correo es requerido';
      return;
    }

    if (!this.emailPattern.test(this.recoveryEmail)) {
      this.recoveryError = 'El correo no es válido';
      return;
    }

    this.authService.forgotPassword(this.recoveryEmail).subscribe({
      next: () => {
        this.isRecoveryStep2 = true;
        this.isRecoverySubmitted = false;
        this.recoveryError = '';
        this.toastService.showSuccess('Código de recuperación enviado a tu email');
        this.cd.detectChanges();
      },
      error: (err) => {
        this.recoveryError = err.error?.message || 'Error al solicitar código';
        this.toastService.showError(this.recoveryError);
        this.cd.detectChanges();
      },
    });
  }

  onResetPassword() {
    this.isRecoverySubmitted = true;
    this.recoveryPasswordErrorMsg = '';
    this.recoveryError = '';

    if (!this.recoveryCode) {
      this.recoveryError = 'El código es requerido';
      return;
    }

    if (!this.newPassword) {
      this.recoveryPasswordErrorMsg = 'La clave es requerida';
      return;
    }

    if (!this.passwordPattern.test(this.newPassword)) {
      this.recoveryPasswordErrorMsg =
        'La clave debe ser alfanumerica, de 8 digitos y un caracter especial';
      return;
    }

    const payload = {
      email: this.recoveryEmail,
      code: this.recoveryCode,
      password: this.newPassword,
    };

    this.authService.resetPassword(payload).subscribe({
      next: () => {
        this.recoverySuccess = 'Contraseña actualizada con éxito. Redirigiendo...';
        this.toastService.showSuccess('¡Contraseña actualizada correctamente!');
        setTimeout(() => {
          this.toggleRecovery(false);
          this.cd.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.recoveryError = err.error?.message || 'Error al actualizar. Verifique el código.';
        this.toastService.showError(this.recoveryError);
        this.cd.detectChanges();
      },
    });
  }

  onLogin() {
    this.isLoginSubmitted = true;
    this.loginError = '';

    if (!this.loginData.email || !this.loginData.password) {
      this.loginError = 'Todos los campos son requeridos';
      return;
    }

    this.authService.login(this.loginData).subscribe({
      next: () => {
        this.toastService.showSuccess('¡Bienvenido de nuevo!');
        this.router.navigate(['/metas']);
      },
      error: (err) => {
        this.loginError = 'Credenciales inválidas o error de conexión';
        this.toastService.showError(this.loginError);
        console.error(err);
        this.cd.detectChanges();
      },
    });
  }

  onRegister() {
    this.isRegisterSubmitted = true;
    this.registerError = '';
    this.emailErrorMsg = '';
    this.passwordErrorMsg = '';

    // 1. Validar campos vacíos
    if (!this.registerData.name || !this.registerData.email || !this.registerData.password) {
      this.registerError = 'Complete todos los campos';
    }

    // 2. Validar Email Formato
    if (this.registerData.email && !this.emailPattern.test(this.registerData.email)) {
      this.emailErrorMsg = 'El correo no es valido';
    }

    // 3. Validar Password Complejidad
    if (this.registerData.password && !this.passwordPattern.test(this.registerData.password)) {
      this.passwordErrorMsg = 'La clave debe ser alfanumerica, de 8 digitos y un caracter especial';
    }

    // Si hay algún error (vacío o formato), detener
    if (this.registerError || this.emailErrorMsg || this.passwordErrorMsg) {
      return;
    }

    this.authService.register(this.registerData).subscribe({
      next: () => {
        this.toastService.showSuccess('¡Cuenta creada con éxito!');
        this.router.navigate(['/metas']);
      },
      error: (err) => {
        this.registerError = 'Error al registrar. Intente con otro email.';
        this.toastService.showError(this.registerError);
        console.error(err);
        this.cd.detectChanges();
      },
    });
  }
}
