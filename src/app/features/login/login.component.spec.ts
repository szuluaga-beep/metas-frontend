import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { of, throwError } from 'rxjs';
import { LoginResponse } from '../../core/models/auth.models';

describe('LoginComponent', () => {
  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
    register: ReturnType<typeof vi.fn>;
    forgotPassword: ReturnType<typeof vi.fn>;
    resetPassword: ReturnType<typeof vi.fn>;
  };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let toastServiceMock: {
    showSuccess: ReturnType<typeof vi.fn>;
    showError: ReturnType<typeof vi.fn>;
  };

  const mockLoginResponse: LoginResponse = {
    _id: '1',
    name: 'Test',
    email: 'test@test.com',
    token: 'token-123',
    role: 'user',
  };

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn(),
      register: vi.fn(),
      forgotPassword: vi.fn(),
      resetPassword: vi.fn(),
    };
    routerMock = { navigate: vi.fn() };
    toastServiceMock = {
      showSuccess: vi.fn(),
      showError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ToastService, useValue: toastServiceMock },
      ],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should start with sign-in panel', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    expect(fixture.componentInstance.isRightPanelActive).toBe(false);
  });

  // ========== Panel Toggle ==========
  describe('togglePanel()', () => {
    it('should switch to sign-up panel', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.togglePanel(true);
      expect(fixture.componentInstance.isRightPanelActive).toBe(true);
    });

    it('should switch to sign-in panel', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.isRightPanelActive = true;
      fixture.componentInstance.togglePanel(false);
      expect(fixture.componentInstance.isRightPanelActive).toBe(false);
    });

    it('should reset errors when toggling', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginError = 'Some error';
      fixture.componentInstance.registerError = 'Another error';
      fixture.componentInstance.togglePanel(true);
      expect(fixture.componentInstance.loginError).toBe('');
      expect(fixture.componentInstance.registerError).toBe('');
    });

    it('should reset forgot password state', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.showForgotPassword = true;
      fixture.componentInstance.togglePanel(false);
      expect(fixture.componentInstance.showForgotPassword).toBe(false);
    });
  });

  // ========== Toggle Password ==========
  describe('togglePassword()', () => {
    it('should toggle password visibility', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      expect(fixture.componentInstance.showPassword).toBe(false);
      fixture.componentInstance.togglePassword();
      expect(fixture.componentInstance.showPassword).toBe(true);
      fixture.componentInstance.togglePassword();
      expect(fixture.componentInstance.showPassword).toBe(false);
    });
  });

  // ========== Login ==========
  describe('onLogin()', () => {
    it('should set error when fields are empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginData = { email: '', password: '' };

      fixture.componentInstance.onLogin();

      expect(fixture.componentInstance.loginError).toBe('Todos los campos son requeridos');
    });

    it('should set error when email is empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginData = { email: '', password: 'pass123' };

      fixture.componentInstance.onLogin();

      expect(fixture.componentInstance.loginError).toBe('Todos los campos son requeridos');
    });

    it('should call authService.login and navigate on success', () => {
      authServiceMock.login.mockReturnValue(of(mockLoginResponse));
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginData = { email: 'test@test.com', password: 'Pass123!' };

      fixture.componentInstance.onLogin();

      expect(authServiceMock.login).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'Pass123!',
      });
      expect(routerMock.navigate).toHaveBeenCalledWith(['/metas']);
      expect(toastServiceMock.showSuccess).toHaveBeenCalledWith('¡Bienvenido de nuevo!');
    });

    it('should set loginError on login failure', () => {
      authServiceMock.login.mockReturnValue(throwError(() => ({ error: { message: 'Invalid' } })));
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginData = { email: 'test@test.com', password: 'wrong' };

      fixture.componentInstance.onLogin();

      expect(fixture.componentInstance.loginError).toBe(
        'Credenciales inválidas o error de conexión'
      );
      expect(toastServiceMock.showError).toHaveBeenCalled();
    });

    it('should mark isLoginSubmitted as true', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.loginData = { email: '', password: '' };
      fixture.componentInstance.onLogin();
      expect(fixture.componentInstance.isLoginSubmitted).toBe(true);
    });
  });

  // ========== Register ==========
  describe('onRegister()', () => {
    it('should set error when fields are empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.registerData = { name: '', email: '', password: '' };

      fixture.componentInstance.onRegister();

      expect(fixture.componentInstance.registerError).toBe('Complete todos los campos');
    });

    it('should set email error for invalid email format', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.registerData = {
        name: 'Juan',
        email: 'bad-email',
        password: 'P@ssw0rd!',
      };

      fixture.componentInstance.onRegister();

      expect(fixture.componentInstance.emailErrorMsg).toBe('El correo no es valido');
    });

    it('should set password error for weak password', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.registerData = {
        name: 'Juan',
        email: 'juan@test.com',
        password: 'short',
      };

      fixture.componentInstance.onRegister();

      expect(fixture.componentInstance.passwordErrorMsg).toContain(
        'La clave debe ser alfanumerica'
      );
    });

    it('should call authService.register and navigate on success', () => {
      authServiceMock.register.mockReturnValue(of(mockLoginResponse));
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.registerData = {
        name: 'Juan',
        email: 'juan@test.com',
        password: 'P@ssw0rd!',
      };

      fixture.componentInstance.onRegister();

      expect(authServiceMock.register).toHaveBeenCalled();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/metas']);
      expect(toastServiceMock.showSuccess).toHaveBeenCalledWith('¡Cuenta creada con éxito!');
    });

    it('should set registerError on register failure', () => {
      authServiceMock.register.mockReturnValue(
        throwError(() => ({ error: { message: 'Email in use' } }))
      );
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.registerData = {
        name: 'Juan',
        email: 'juan@test.com',
        password: 'P@ssw0rd!',
      };

      fixture.componentInstance.onRegister();

      expect(fixture.componentInstance.registerError).toBe(
        'Error al registrar. Intente con otro email.'
      );
    });

    it('should mark isRegisterSubmitted as true', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.onRegister();
      expect(fixture.componentInstance.isRegisterSubmitted).toBe(true);
    });
  });

  // ========== Recovery Flow ==========
  describe('toggleRecovery()', () => {
    it('should show forgot password form', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.toggleRecovery(true);
      expect(fixture.componentInstance.showForgotPassword).toBe(true);
      expect(fixture.componentInstance.isRecoveryStep2).toBe(false);
    });

    it('should reset all recovery state', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'test@test.com';
      fixture.componentInstance.recoveryCode = '123456';
      fixture.componentInstance.recoveryError = 'error';

      fixture.componentInstance.toggleRecovery(true);

      expect(fixture.componentInstance.recoveryEmail).toBe('');
      expect(fixture.componentInstance.recoveryCode).toBe('');
      expect(fixture.componentInstance.recoveryError).toBe('');
    });
  });

  describe('onForgotPassword()', () => {
    it('should set error when email is empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.showForgotPassword = true;
      fixture.componentInstance.recoveryEmail = '';

      fixture.componentInstance.onForgotPassword();

      expect(fixture.componentInstance.recoveryError).toBe('El correo es requerido');
    });

    it('should validate email format', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'invalid-email';

      fixture.componentInstance.onForgotPassword();

      expect(fixture.componentInstance.recoveryError).toBe('El correo no es válido');
    });

    it('should call forgotPassword and advance to step 2 on success', () => {
      authServiceMock.forgotPassword.mockReturnValue(of({ message: 'Sent' }));
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'test@test.com';

      fixture.componentInstance.onForgotPassword();

      expect(authServiceMock.forgotPassword).toHaveBeenCalledWith('test@test.com');
      expect(fixture.componentInstance.isRecoveryStep2).toBe(true);
      expect(toastServiceMock.showSuccess).toHaveBeenCalled();
    });

    it('should show error on forgotPassword failure', () => {
      authServiceMock.forgotPassword.mockReturnValue(
        throwError(() => ({ error: { message: 'User not found' } }))
      );
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'test@test.com';

      fixture.componentInstance.onForgotPassword();

      expect(fixture.componentInstance.recoveryError).toBe('User not found');
    });
  });

  describe('onResetPassword()', () => {
    it('should set error when code is empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryCode = '';
      fixture.componentInstance.newPassword = 'P@ssw0rd!';

      fixture.componentInstance.onResetPassword();

      expect(fixture.componentInstance.recoveryError).toBe('El código es requerido');
    });

    it('should set error when password is empty', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryCode = '123456';
      fixture.componentInstance.newPassword = '';

      fixture.componentInstance.onResetPassword();

      expect(fixture.componentInstance.recoveryPasswordErrorMsg).toBe('La clave es requerida');
    });

    it('should validate password complexity', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryCode = '123456';
      fixture.componentInstance.newPassword = 'weak';

      fixture.componentInstance.onResetPassword();

      expect(fixture.componentInstance.recoveryPasswordErrorMsg).toContain(
        'La clave debe ser alfanumerica'
      );
    });

    it('should call resetPassword on valid data', () => {
      authServiceMock.resetPassword.mockReturnValue(of({ message: 'Updated' }));
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'test@test.com';
      fixture.componentInstance.recoveryCode = '123456';
      fixture.componentInstance.newPassword = 'P@ssw0rd!';

      fixture.componentInstance.onResetPassword();

      expect(authServiceMock.resetPassword).toHaveBeenCalledWith({
        email: 'test@test.com',
        code: '123456',
        password: 'P@ssw0rd!',
      });
      expect(fixture.componentInstance.recoverySuccess).toContain(
        'Contraseña actualizada con éxito'
      );
    });

    it('should show error on resetPassword failure', () => {
      authServiceMock.resetPassword.mockReturnValue(
        throwError(() => ({ error: { message: 'Invalid code' } }))
      );
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.componentInstance.recoveryEmail = 'test@test.com';
      fixture.componentInstance.recoveryCode = '999999';
      fixture.componentInstance.newPassword = 'P@ssw0rd!';

      fixture.componentInstance.onResetPassword();

      expect(fixture.componentInstance.recoveryError).toBe('Invalid code');
    });
  });
});
