import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, switchMap, take } from 'rxjs';

import { AuthService } from 'src/app/auth/auth.service';
import { environment } from 'src/environments/environment';

@Injectable()
export class BffAuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const adminBase = environment.bffBaseUrl;
    const sellerBase = environment.sellerApiBaseUrl;

    const isTarget =
      req.url.startsWith(adminBase) ||
      req.url.startsWith(sellerBase);

    if (!isTarget) return next.handle(req);

    return this.auth.getAccessToken$().pipe(
      take(1),
      switchMap(token => {
        console.log('[BffAuthInterceptor]', req.url, 'token?', !!token);

        if (!token) return next.handle(req);

        return next.handle(req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        }));
      })
    );
  }
}

