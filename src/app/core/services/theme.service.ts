/**
 * ThemeService - Servicio de Gestión de Temas
 *
 * Este servicio maneja el cambio entre tema claro y oscuro.
 *
 * ¿Qué hace?
 * 1. Mantiene el estado del tema actual usando Angular signals
 * 2. Persiste la preferencia del usuario en localStorage
 * 3. Aplica la clase del tema al body del documento
 * 4. Proporciona método para alternar entre temas
 */
import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  /** Clave para almacenar el tema en localStorage */
  private readonly STORAGE_KEY = 'app-theme';

  /** Estado actual del tema usando signals */
  private currentTheme = signal<Theme>(this.getInitialTheme());

  /** Tema actual como señal de solo lectura */
  readonly theme$ = this.currentTheme.asReadonly();

  constructor() {
    // Efecto que aplica el tema cada vez que cambia
    effect(() => {
      this.applyTheme(this.currentTheme());
    });
  }

  /**
   * Obtiene el tema inicial desde localStorage o usa el predeterminado
   */
  private getInitialTheme(): Theme {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(this.STORAGE_KEY) as Theme;
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    }
    return 'dark'; // Tema predeterminado
  }

  /**
   * Aplica el tema al documento
   */
  private applyTheme(theme: Theme): void {
    if (typeof document !== 'undefined') {
      document.body.classList.remove('theme-light', 'theme-dark');
      document.body.classList.add(`theme-${theme}`);
    }
  }

  /**
   * Alterna entre tema claro y oscuro
   */
  toggleTheme(): void {
    const newTheme: Theme = this.currentTheme() === 'light' ? 'dark' : 'light';
    this.currentTheme.set(newTheme);

    // Guardar en localStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, newTheme);
    }
  }

  /**
   * Obtiene el tema actual
   */
  getTheme(): Theme {
    return this.currentTheme();
  }

  /**
   * Verifica si el tema actual es oscuro
   */
  isDark(): boolean {
    return this.currentTheme() === 'dark';
  }
}
