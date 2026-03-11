import { TestBed } from '@angular/core/testing';
import { ThemeService, Theme } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    // Limpiar localStorage antes de cada test
    localStorage.clear();
    // Limpiar clases del body
    document.body.classList.remove('theme-light', 'theme-dark');

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to dark theme when no saved preference', () => {
    expect(service.getTheme()).toBe('dark');
  });

  it('should return true for isDark() when theme is dark', () => {
    expect(service.isDark()).toBe(true);
  });

  it('should toggle from dark to light', () => {
    service.toggleTheme();
    expect(service.getTheme()).toBe('light');
    expect(service.isDark()).toBe(false);
  });

  it('should toggle from light to dark', () => {
    service.toggleTheme(); // dark -> light
    service.toggleTheme(); // light -> dark
    expect(service.getTheme()).toBe('dark');
    expect(service.isDark()).toBe(true);
  });

  it('should persist theme to localStorage on toggle', () => {
    service.toggleTheme();
    expect(localStorage.getItem('app-theme')).toBe('light');
  });

  it('should expose theme as readonly signal', () => {
    expect(service.theme$()).toBe('dark');
    service.toggleTheme();
    expect(service.theme$()).toBe('light');
  });

  it('should apply theme class to body', () => {
    // El efecto aplica la clase al body
    TestBed.flushEffects();
    expect(document.body.classList.contains('theme-dark')).toBe(true);

    service.toggleTheme();
    TestBed.flushEffects();
    expect(document.body.classList.contains('theme-light')).toBe(true);
    expect(document.body.classList.contains('theme-dark')).toBe(false);
  });

  it('should load saved theme from localStorage', () => {
    localStorage.setItem('app-theme', 'light');

    // Recrear el servicio con TestBed para respetar el injection context
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const newService = TestBed.inject(ThemeService);
    expect(newService.getTheme()).toBe('light');
  });

  it('should fallback to dark when localStorage has invalid value', () => {
    localStorage.setItem('app-theme', 'invalid-theme');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const newService = TestBed.inject(ThemeService);
    expect(newService.getTheme()).toBe('dark');
  });
});
