/**
 * Layout Component
 *
 * Componente principal que contiene:
 * - Header con navegación
 * - Avatar del usuario con menú desplegable
 * - Área de contenido principal
 */
import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { User } from '../../models/auth.models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="layout">
      <header class="app-header">
        <div class="header-container">
          <!-- Logo -->
          <div class="logo">
            <span class="logo-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
              </svg>
            </span>
            <span class="logo-text">GestorMetas</span>
          </div>

          <!-- Navegación -->
          <nav class="nav-items">
            <a routerLink="/metas" routerLinkActive="active" class="nav-link">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
              </svg>
              Mis Metas
            </a>

            <!-- Botón de Cambio de Tema -->
            <button
              class="theme-toggle-btn"
              (click)="toggleTheme()"
              [title]="themeService.isDark() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
            >
              <!-- Icono Sol (tema claro) -->
              <svg
                *ngIf="themeService.isDark()"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
              <!-- Icono Luna (tema oscuro) -->
              <svg
                *ngIf="!themeService.isDark()"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            </button>

            <!-- Avatar con Menú Desplegable -->
            <div class="user-menu" (click)="toggleMenu($event)">
              <div class="avatar" [title]="user?.name || 'Usuario'">
                {{ getInitials() }}
              </div>

              <!-- Menú Desplegable -->
              <div class="dropdown-menu" *ngIf="isMenuOpen" (click)="$event.stopPropagation()">
                <div class="dropdown-header">
                  <div class="user-info">
                    <span class="user-name">{{ user?.name || 'Usuario' }}</span>
                    <span class="user-email">{{ user?.email || '' }}</span>
                  </div>
                </div>
                <div class="dropdown-divider"></div>
                <button class="dropdown-item" (click)="logout()">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </nav>
        </div>
      </header>
      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .app-header {
        background: var(--card-bg);
        border-bottom: 1px solid var(--border-color);
        height: 60px;
        display: flex;
        align-items: center;
        position: sticky;
        top: 0;
        z-index: 100;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
        transition: background-color 0.3s ease;
      }

      .header-container {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        font-size: 1.1rem;
        color: var(--text-main);
      }

      .logo-icon {
        background: var(--primary-color);
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .nav-items {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .nav-link {
        color: var(--text-secondary);
        text-decoration: none;
        font-weight: 500;
        font-size: 0.95rem;
        transition: color 0.2s;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .nav-link:hover,
      .nav-link.active {
        color: var(--primary-color);
      }

      /* Avatar del Usuario */
      .user-menu {
        position: relative;
      }

      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.9rem;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        text-transform: uppercase;
      }

      .avatar:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }

      /* Botón Toggle de Tema */
      .theme-toggle-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 1px solid var(--border-color);
        background: var(--card-bg);
        color: var(--text-secondary);
        cursor: pointer;
        transition: all 0.3s ease;
      }

      .theme-toggle-btn:hover {
        background: var(--primary-color);
        color: white;
        border-color: var(--primary-color);
        transform: rotate(15deg);
      }

      /* Menú Desplegable */
      .dropdown-menu {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        background: var(--card-bg);
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        border: 1px solid var(--border-color);
        min-width: 220px;
        overflow: hidden;
        animation: dropdownFadeIn 0.2s ease-out;
        z-index: 1000;
      }

      @keyframes dropdownFadeIn {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .dropdown-header {
        padding: 16px;
        background: var(--bg-color);
      }

      .user-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .user-name {
        font-weight: 600;
        color: var(--text-main);
        font-size: 0.95rem;
      }

      .user-email {
        color: var(--text-secondary);
        font-size: 0.85rem;
      }

      .dropdown-divider {
        height: 1px;
        background: var(--border-color);
      }

      .dropdown-item {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 14px 16px;
        border: none;
        background: none;
        font-size: 0.9rem;
        color: var(--text-main);
        cursor: pointer;
        transition: background 0.2s;
        text-align: left;
      }

      .dropdown-item:hover {
        background: var(--border-color);
      }

      .dropdown-item svg {
        color: var(--text-secondary);
      }

      .dropdown-item:hover svg {
        color: var(--error-color);
      }

      .dropdown-item:hover {
        color: var(--error-color);
      }

      .app-content {
        max-width: 1200px;
        margin: 0 auto;
        padding: 30px 20px;
      }
    `,
  ],
})
export class LayoutComponent implements OnInit {
  /** Usuario actual logueado */
  user: User | null = null;

  /** Controla si el menú desplegable está abierto */
  isMenuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    // Obtener información del usuario logueado
    this.user = this.authService.getUser();
  }

  /**
   * Obtiene las iniciales del nombre del usuario para el avatar
   * Ejemplo: "Juan Pérez" -> "JP"
   */
  getInitials(): string {
    if (!this.user?.name) return '?';

    const names = this.user.name.split(' ');
    if (names.length >= 2) {
      return names[0][0] + names[1][0];
    }
    return names[0].substring(0, 2);
  }

  /**
   * Alterna la visibilidad del menú desplegable
   */
  toggleMenu(event: Event): void {
    event.stopPropagation();
    this.isMenuOpen = !this.isMenuOpen;
  }

  /**
   * Cierra el menú cuando se hace clic fuera de él
   */
  @HostListener('document:click')
  closeMenu(): void {
    this.isMenuOpen = false;
  }

  /**
   * Cierra sesión y redirige al login
   */
  logout(): void {
    this.isMenuOpen = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  /**
   * Alterna entre tema claro y oscuro
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
