import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginRequest, SignUpRequest } from './models/auth.model';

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
}
