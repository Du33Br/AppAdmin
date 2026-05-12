import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard funcional (Angular 18+) que protege rotas privadas.
 * Redireciona para /login caso o usuário não esteja autenticado.
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router      = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  console.warn('[Guard] Acesso negado — usuário não autenticado. Redirecionando para login.');
  return router.createUrlTree(['/login']);
};
