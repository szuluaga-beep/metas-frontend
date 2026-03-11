import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { LoginResponse } from '../models/auth.models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:5000/api';

  const mockLoginResponse: LoginResponse = {
    _id: '123',
    name: 'Test User',
    email: 'test@test.com',
    token: 'jwt-token-abc',
    role: 'user',
  };

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ========== LOGIN ==========
  describe('login()', () => {
    it('should call POST auth/login with credentials', () => {
      const credentials = { email: 'test@test.com', password: '123456' };

      service.login(credentials).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(credentials);
      req.flush(mockLoginResponse);
    });

    it('should store token and user in localStorage on success', () => {
      service.login({ email: 'test@test.com', password: '123456' }).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      req.flush(mockLoginResponse);

      expect(localStorage.getItem('token')).toBe('jwt-token-abc');
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockLoginResponse));
    });

    it('should NOT store data when response has no token', () => {
      const noTokenResponse = { ...mockLoginResponse, token: '' };

      service.login({ email: 'test@test.com', password: '123456' }).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      req.flush(noTokenResponse);

      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  // ========== REGISTER ==========
  describe('register()', () => {
    it('should call POST auth/register with user data', () => {
      const userData = { name: 'New User', email: 'new@test.com', password: 'Abc123!@' };

      service.register(userData).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(userData);
      req.flush(mockLoginResponse);
    });

    it('should store token and user on successful registration', () => {
      service.register({ name: 'User', email: 'u@t.com', password: 'P@ss1234' }).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/register`);
      req.flush(mockLoginResponse);

      expect(localStorage.getItem('token')).toBe('jwt-token-abc');
      expect(localStorage.getItem('user')).toBeTruthy();
    });
  });

  // ========== LOGOUT ==========
  describe('logout()', () => {
    it('should remove token and user from localStorage', () => {
      localStorage.setItem('token', 'some-token');
      localStorage.setItem('user', '{"name":"test"}');

      service.logout();

      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  // ========== IS AUTHENTICATED ==========
  describe('isAuthenticated()', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('token', 'valid-token');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  // ========== GET USER ==========
  describe('getUser()', () => {
    it('should return user object from localStorage', () => {
      localStorage.setItem('user', JSON.stringify(mockLoginResponse));

      const user = service.getUser();
      expect(user).toBeTruthy();
      expect(user?.name).toBe('Test User');
      expect(user?.email).toBe('test@test.com');
    });

    it('should return null when no user in localStorage', () => {
      expect(service.getUser()).toBeNull();
    });
  });

  // ========== FORGOT PASSWORD ==========
  describe('forgotPassword()', () => {
    it('should call POST auth/forgot-password with email', () => {
      service.forgotPassword('test@test.com').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/forgot-password`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@test.com' });
      req.flush({ message: 'Code sent' });
    });
  });

  // ========== RESET PASSWORD ==========
  describe('resetPassword()', () => {
    it('should call PUT auth/reset-password with data', () => {
      const data = { email: 'test@test.com', code: '123456', password: 'NewP@ss1' };

      service.resetPassword(data).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/reset-password`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(data);
      req.flush({ message: 'Password updated' });
    });
  });
});
