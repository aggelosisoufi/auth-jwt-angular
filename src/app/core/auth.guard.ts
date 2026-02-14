// import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
// import { inject } from '@angular/core';
// import { AuthService } from './auth.service';

// export const authGuard: CanActivateFn = () => {
//   const auth = inject(AuthService);
//   const router = inject(Router);

//   // if user is authenticated → allow access
//   if (auth.isAuthenticated()) {
//     return true;
//   }

//   // if not authenticated → redirect to /login, replacing URL
//   return new RedirectCommand(router.parseUrl('/login'), { replaceUrl: true });
// };

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  // Here you could call `/api/auth/me` to check session if needed
  // For now, allow access — cookies and backend will enforce auth.
  return true;
}