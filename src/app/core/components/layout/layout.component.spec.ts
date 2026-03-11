import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LayoutComponent } from './layout.component';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { User } from '../../models/auth.models';
import { provideRouter } from '@angular/router';

describe('LayoutComponent', () => {
  let authServiceMock: {
    getUser: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  const mockUser: User = {
    _id: '1',
    name: 'Juan Pérez',
    email: 'juan@test.com',
    role: 'user',
  };

  beforeEach(async () => {
    localStorage.clear();
    authServiceMock = {
      getUser: vi.fn().mockReturnValue(mockUser),
      logout: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load user on init', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.user).toEqual(mockUser);
  });

  it('should get two-letter initials from full name', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.getInitials()).toBe('JP');
  });

  it('should get two-character initials from single name', () => {
    authServiceMock.getUser.mockReturnValue({ ...mockUser, name: 'Ana' });
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.getInitials()).toBe('An');
  });

  it('should return ? when no user name', () => {
    authServiceMock.getUser.mockReturnValue(null);
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.getInitials()).toBe('?');
  });

  it('should toggle menu open state', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.isMenuOpen).toBe(false);

    const event = new Event('click');
    vi.spyOn(event, 'stopPropagation');
    fixture.componentInstance.toggleMenu(event);

    expect(fixture.componentInstance.isMenuOpen).toBe(true);
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should close menu on document click', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    fixture.componentInstance.isMenuOpen = true;

    fixture.componentInstance.closeMenu();

    expect(fixture.componentInstance.isMenuOpen).toBe(false);
  });

  it('should logout and navigate to login', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
    fixture.componentInstance.isMenuOpen = true;

    fixture.componentInstance.logout();

    expect(authServiceMock.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
    expect(fixture.componentInstance.isMenuOpen).toBe(false);
  });

  it('should toggle theme via themeService', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    const themeService = TestBed.inject(ThemeService);
    const toggleSpy = vi.spyOn(themeService, 'toggleTheme');

    fixture.componentInstance.toggleTheme();

    expect(toggleSpy).toHaveBeenCalled();
  });

  it('should render logo text', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('GestorMetas');
  });

  it('should render Mis Metas nav link', () => {
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Mis Metas');
  });
});
