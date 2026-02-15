import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginRequest, SignUpRequest } from './models/auth.model';
import { HttpStatus } from './enums/http-status.enum';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = '/api/auth';

  /** Login — backend sets HttpOnly cookies automatically */
  login(req: LoginRequest) {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/signin`,
      req,
      { withCredentials: true }
    ).pipe(
      tap(() => console.log('User logged in successfully (cookies set)'))
    );
  }

  /** Register — backend returns simple confirmation message */
  register(req: SignUpRequest) {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/signup`,
      req
    );
  }

  /** Logout — backend clears cookies */
  logout() {
    return this.http.post(`${this.baseUrl}/logout`, {}, { withCredentials: true })
      .pipe(tap(() => console.log('User logged out (cookies cleared)')));
  }

  /** Helper for unauthorized handling */
  handleUnauthorized() {
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  refreshToken() {
    return this.http.post(`${this.baseUrl}/refresh-token`, {}, { withCredentials: true })
      .pipe(tap(() => console.log('Access token refreshed successfully')));
  }

  getAuthErrorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallback;
    }

    if (error.status === HttpStatus.TOO_MANY_REQUESTS) {
      const retryAfterSeconds = this.getRetryAfterSeconds(error);
      if (retryAfterSeconds !== null) {
        return `Too many requests. Try again in ${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'}.`;
      }

      return 'Too many requests. Please try again later.';
    }

    if (typeof error.error === 'object' && error.error !== null) {
      if (typeof error.error.detail === 'string' && error.error.detail.trim().length > 0) {
        return error.error.detail;
      }

      if (typeof error.error.title === 'string' && error.error.title.trim().length > 0) {
        return error.error.title;
      }
    }

    if (typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }

    if (error.error?.message && typeof error.error.message === 'string') {
      return error.error.message;
    }

    return fallback;
  }

  private getRetryAfterSeconds(error: HttpErrorResponse): number | null {
    const value =
      error.headers.get('Retry-After') ??
      error.headers.get('X-Rate-Limit-Retry-After-Seconds');
    if (!value) return null;

    const parsedSeconds = Number(value);
    if (Number.isFinite(parsedSeconds) && parsedSeconds > 0) {
      return Math.ceil(parsedSeconds);
    }

    const parsedDateMs = Date.parse(value);
    if (!Number.isNaN(parsedDateMs)) {
      const secondsUntilRetry = Math.ceil((parsedDateMs - Date.now()) / 1000);
      return secondsUntilRetry > 0 ? secondsUntilRetry : null;
    }

    return null;
  }
}
