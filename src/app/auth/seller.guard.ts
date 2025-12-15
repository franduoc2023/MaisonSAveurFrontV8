import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { AuthService } from './auth.service';
import { UserService } from '../services/user.service';

export const sellerGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const users = inject(UserService);
  const router = inject(Router);

  // 1) si no está logueado -> login
  if (!auth.isAuthenticated()) {
    localStorage.setItem('returnUrl', state.url);
    router.navigate(['/login']);
    return false;
  }

  // 2) si ya tenemos rol -> validar
  const roleCached = (auth.getRole() ?? '').toUpperCase();
  if (roleCached === 'ADMIN' || roleCached === 'SELLER') return true;

  // 3) si no hay rol -> pedir /me y cachear
  return users.getMyProfile().pipe(
    map(profile => {
      const role = (profile?.role ?? '').toUpperCase();
      auth.setRoleFromBackend(role || null);

      if (role === 'ADMIN' || role === 'SELLER') return true;

      router.navigate(['/home']);
      return false;
    }),
    catchError(err => {
      console.error('[sellerGuard] getMyProfile error:', err);
      router.navigate(['/home']);
      return of(false);
    })
  );
};
