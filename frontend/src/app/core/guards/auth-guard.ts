
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  try {
    const payload = token.split('.')[1];

    if (!payload) {
      throw new Error('Token inválido');
    }

    const datos = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    );

    const ahora = Math.floor(Date.now() / 1000);

    if (!datos.exp || datos.exp <= ahora) {
      throw new Error('Token vencido');
    }

    return true;

  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    return router.createUrlTree(['/login']);
  }
};
