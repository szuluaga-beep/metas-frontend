/**
 * No Auth Guard
 *
 * Este guard protege rutas públicas (como /login) de usuarios
 * que ya están autenticados.
 *
 * Si el usuario ya tiene sesión activa y intenta acceder a /login,
 * será redirigido automáticamente a /metas.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const noAuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si el usuario YA está autenticado, redirigir a metas
  if (authService.isAuthenticated()) {
    router.navigate(['/metas']);
    return false; // No permitir acceso a /login
  }

  // Si NO está autenticado, permitir acceso a /login
  return true;
};
