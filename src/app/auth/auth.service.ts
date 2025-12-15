// src/app/auth/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';

import { MsalService, MsalBroadcastService } from '@azure/msal-angular';
import {
  AccountInfo,
  AuthenticationResult,
  InteractionStatus,
  InteractionRequiredAuthError
} from '@azure/msal-browser';

import { filter, catchError, map } from 'rxjs/operators';
import { BehaviorSubject, from, Observable, of } from 'rxjs';

import { loginRequest } from './msal-angular.config';
import { NativeAuthService, UserProfile } from './native-auth.service';
import { isNative, isWeb } from '../core/platform.util';
import { environment } from 'src/environments/environment';
import { UserService } from '../services/user.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private msal = inject(MsalService);
  private broadcast = inject(MsalBroadcastService);
  private nativeAuth = inject(NativeAuthService);
  private router = inject(Router);

  // /me
  private users = inject(UserService);

  currentUser: AccountInfo | null = null;
  userProfile: UserProfile | null = null;

  private readonly useWebMsal = isWeb();

  private authStateSubject = new BehaviorSubject<boolean>(false);
  isAuthenticated$ = this.authStateSubject.asObservable();

  private userProfileSubject = new BehaviorSubject<UserProfile | null>(null);
  userProfile$ = this.userProfileSubject.asObservable();

  //  Admin only
  isAdmin$ = this.userProfile$.pipe(
    map(p => ((p?.role ?? '').toUpperCase() === 'ADMIN'))
  );

  // Seller OR Admin (para mostrar Seller Dashboard en navbar)
  isSellerOrAdmin$ = this.userProfile$.pipe(
    map(p => {
      const role = (p?.role ?? '').toUpperCase();
      return role === 'ADMIN' || role === 'SELLER';
    })
  );

  private roleFetchInFlight = false;

  constructor() {
    console.log('[AuthService] Platform:', Capacitor.getPlatform());
    console.log('[AuthService] useWebMsal:', this.useWebMsal);

    if (this.useWebMsal) {
      this.setupWebMsal();

      // sincroniza inmediatamente desde cache al arrancar
      this.syncFromMsalCache();
    } else if (isNative()) {
      this.nativeAuth.userProfile$.subscribe((profile: UserProfile | null) => {
        this.setUserProfile(profile);
        this.authStateSubject.next(!!profile);
      });
    }
  }

  private setUserProfile(profile: UserProfile | null) {
    this.userProfile = profile;
    this.userProfileSubject.next(profile);
  }

  // al iniciar la app, si ya hay cuentas en MSAL (cached), setea todo ya
  private syncFromMsalCache() {
    try {
      const accounts = this.msal.instance.getAllAccounts();
      if (accounts.length > 0) {
        const active = this.msal.instance.getActiveAccount() ?? accounts[0];
        this.msal.instance.setActiveAccount(active);

        this.currentUser = active;
        this.setProfileFromAccount(active);
        this.authStateSubject.next(true);

        // si no viene rol en claims → pedirlo al backend una sola vez
        this.ensureRoleLoadedFromBackendIfMissing();
      } else {
        this.currentUser = null;
        this.setUserProfile(null);
        this.authStateSubject.next(false);
      }
    } catch (e) {
      console.error('[AuthService] syncFromMsalCache error', e);
    }
  }

  // ===================================
  // WEB LOGIN (MSAL)
  // ===================================
  private setupWebMsal() {
    const msal = this.msal;
    const broadcast = this.broadcast;

    msal.handleRedirectObservable().subscribe({
      next: (result: AuthenticationResult | null) => {
        if (result) {
          console.log('[AuthService] Login redirect result:', result);

          msal.instance.setActiveAccount(result.account);
          this.currentUser = result.account;

          this.setProfileFromAccount(result.account);
          this.authStateSubject.next(true);

          // si no viene rol en claims → pedirlo al backend una sola vez
          this.ensureRoleLoadedFromBackendIfMissing();

          const returnUrl = localStorage.getItem('returnUrl') || '/home';
          localStorage.removeItem('returnUrl');
          this.router.navigate([returnUrl]);
        }
      },
      error: err => console.error('[AuthService] redirect error', err)
    });

    broadcast.inProgress$
      .pipe(filter(status => status === InteractionStatus.None))
      .subscribe(() => {
        const accounts = msal.instance.getAllAccounts();

        if (accounts.length > 0) {
          const active = msal.instance.getActiveAccount() ?? accounts[0];
          msal.instance.setActiveAccount(active);

          this.currentUser = active;
          this.setProfileFromAccount(active);
          this.authStateSubject.next(true);

          // si no viene rol en claims → pedirlo al backend una sola vez
          this.ensureRoleLoadedFromBackendIfMissing();
        } else {
          this.currentUser = null;
          this.setUserProfile(null);
          this.authStateSubject.next(false);
        }
      });
  }

  private setProfileFromAccount(account: AccountInfo | null) {
    if (!account || !account.idTokenClaims) {
      this.setUserProfile(null);
      return;
    }

    const claims: any = account.idTokenClaims;

    const email =
      Array.isArray(claims.emails) && claims.emails.length > 0
        ? claims.emails[0]
        : claims.email ?? null;

    // Si B2C no manda roles en el token, null
    const role =
      (Array.isArray(claims.roles) && claims.roles.length > 0 ? claims.roles[0] : null) ??
      claims.role ??
      claims.extension_Role ??
      claims['extension_Role'] ??
      null;

    const profile: UserProfile = {
      name: claims.given_name ?? claims.name ?? null,
      email,
      oid: claims.oid ?? claims.sub ?? null,
      role
    };

    this.setUserProfile(profile);
    console.log('[AuthService] Profile loaded:', profile);
  }

  // /me sólo si no hay rol (o está vacío), y sólo una vez
  private ensureRoleLoadedFromBackendIfMissing() {
    if (!this.useWebMsal) return;
    if (!this.isAuthenticated()) return;

    const currentRole = (this.userProfile?.role ?? '').trim();
    if (currentRole) return;

    if (this.roleFetchInFlight) return;
    this.roleFetchInFlight = true;

    this.users.getMyProfile().subscribe({
      next: (profile: any) => {
        const role = (profile?.role ?? null);
        console.log('[AuthService] Role from backend (/me):', role);
        this.setRoleFromBackend(role ? String(role).toUpperCase() : null);
        this.roleFetchInFlight = false;
      },
      error: (err) => {
        console.error('[AuthService] /me error:', err);
        this.roleFetchInFlight = false;
      }
    });
  }

  setRoleFromBackend(role: string | null) {
    const current = this.userProfile ?? {};
    const updated: UserProfile = { ...current, role };
    this.setUserProfile(updated);
  }

  getRole(): string | null {
    return this.userProfile?.role ?? null;
  }

  isAdmin(): boolean {
    return (this.getRole() ?? '').toUpperCase() === 'ADMIN';
  }

  // ===================================
  // Access token para llamar al BFF
  // ===================================
  getAccessToken$(): Observable<string | null> {
    if (isNative()) {
      const t = this.nativeAuth.getAccessToken();
      return of(t ?? null);
    }

    // Si no estamos en web MSAL, no hay token
    if (!this.useWebMsal) return of(null);

    const instance = this.msal.instance;

    const account =
      instance.getActiveAccount()
      ?? instance.getAllAccounts()[0]
      ?? null;

    if (!account) {
      console.warn('[AuthService] getAccessToken$: no account');
      return of(null);
    }

    const apiScopes = environment.azureB2C?.apiScopes ?? [];
    if (apiScopes.length === 0) {
      console.warn('[AuthService] azureB2C.apiScopes vacío. Revisa environment.');
      return of(null);
    }

    return from(
      instance.acquireTokenSilent({
        account,
        scopes: apiScopes
      })
    ).pipe(
      map((res: any) => {
        const access = res?.accessToken ?? '';
        const id = res?.idToken ?? '';

        if (access && access.length > 0) {
          return access;
        }
        if (id && id.length > 0) {
          console.warn('[AuthService] accessToken vacío, usando idToken como fallback');
          return id;
        }

        return null;
      }),
      catchError(err => {
        if (err instanceof InteractionRequiredAuthError) {
          console.warn('[AuthService] Interaction required for token. Returning null.');
          return of(null);
        }
        console.error('[AuthService] acquireTokenSilent error', err);
        return of(null);
      })
    );
  }

  async login(): Promise<void> {
    if (this.useWebMsal) {
      console.log('[AuthService] loginRedirect');
      await this.msal.loginRedirect(loginRequest);
    } else {
      await this.nativeAuth.login();
    }
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    this.setUserProfile(null);
    this.authStateSubject.next(false);
    this.roleFetchInFlight = false;

    if (this.useWebMsal) {
      await this.msal.logoutRedirect();
    } else {
      await this.nativeAuth.logout();
    }
  }

  isAuthenticated(): boolean {
    if (this.useWebMsal) {
      const accounts = this.msal.instance.getAllAccounts();
      const isLogged = accounts.length > 0;

      if (isLogged) {
        const active = this.msal.instance.getActiveAccount() ?? accounts[0];
        this.msal.instance.setActiveAccount(active);

        if (!this.currentUser) {
          this.currentUser = active;
          this.setProfileFromAccount(this.currentUser);
        }
      }
      return isLogged;
    }

    return this.nativeAuth.isAuthenticated();
  }
}
