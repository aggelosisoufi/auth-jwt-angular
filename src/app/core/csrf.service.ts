import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CsrfService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = '/api/csrf';

  /**
   * Retrieves CSRF token from backend.
   * Spring sends both a JSON body (token, headerName, parameterName)
   * and sets a cookie `XSRF-TOKEN`, which Angular's HttpClient will
   * automatically use for future mutating requests (POST, PUT, DELETE).
   */
  getCsrfToken() {
    return this.http.get<{ token: string; headerName: string; parameterName: string }>(
      this.baseUrl,
      { withCredentials: true }
    ).pipe(
      tap((res) => {
        console.log('CSRF token initialized');
        console.log('Token:', res.token);
        console.log('Header name:', res.headerName);
        console.log('Parameter name:', res.parameterName);
      })
    );
  }

  /**
   * Optional: call this during app initialization to ensure
   * the XSRF-TOKEN cookie exists before any POST/PUT/DELETE calls.
   */
  initCsrf() {
    this.getCsrfToken().subscribe({
      next: () => console.log('CSRF token successfully set'),
      error: (err) => console.error('❌ Failed to fetch CSRF token', err)
    });
  }
}
