import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';
import { UserService } from '../services/user.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const users = inject(UserService);
  const router = inject(Router);

  // 1) Primero: si no está logueado, que authGuard haga lo suyo
  if (!auth.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  // 2) Si ya sabemos que es admin por cache → ok
  if (auth.isAdmin()) return true;

  // 3) Si no sabemos rol → pedirlo al backend (/me)
  return users.getMyProfile().pipe(
    map(profile => {
      const role = (profile?.role ?? '').toUpperCase();

      // cache en AuthService
      auth.setRoleFromBackend(role);

      if (role === 'ADMIN') return true;

      router.navigate(['/home']);
      return false;
    }),
    catchError(err => {
      console.error('[adminGuard] getMyProfile() error:', err);
      router.navigate(['/home']);
      return of(false);
    })
  );
};
