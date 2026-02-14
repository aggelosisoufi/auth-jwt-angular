import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  // Always include cookies for backend auth
  const authReq = req.clone({ withCredentials: true });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/refresh-token')) {
        // Attempt to refresh the token
        return auth.refreshToken().pipe(
          switchMap(() => {
            console.log('Retrying original request after refresh...');
            return next(authReq); // retry original
          }),
          catchError(refreshErr => {
            console.warn('Refresh token failed:', refreshErr);
            auth.handleUnauthorized();
            return throwError(() => refreshErr);
          })
        );
      }
      return throwError(() => err);
    })
  );
};
