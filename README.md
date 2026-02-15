# Angular JWT Auth (Cookie + CSRF)

Standalone Angular 20 frontend for authentication with:
- register and login forms
- cookie-based JWT session handling
- CSRF initialization on app startup
- automatic refresh-token retry on `401`

This app is configured to run with a backend API via Angular proxy (`/api` -> `http://localhost:8013`).

## Features

- Standalone Angular architecture (`bootstrapApplication`, lazy loaded routes)
- Reactive forms with validation for:
  - `email`
  - password strength (`8-64`, upper/lowercase, number, special char, no spaces)
  - first and last name minimum length on registration
- Auth API integration:
  - `POST /api/auth/signup`
  - `POST /api/auth/signin`
  - `POST /api/auth/logout`
  - `POST /api/auth/refresh-token`
- Auth error handling:
  - `429 Too Many Requests` for `/api/auth/signin` and `/api/auth/signup`
    - reads `Retry-After` header and shows retry time in UI
  - `409 Conflict` for duplicate signup email
    - reads RFC7807 `ProblemDetail.detail` and shows backend message
- Global HTTP interceptor:
  - always sends `withCredentials: true`
  - on `401`, attempts refresh then retries original request
  - redirects to `/login` if refresh fails
- CSRF bootstrap (`GET /api/csrf`) on app init
- Dashboard demo fetch from protected endpoint (`GET /api/user`)

## Environment

Provided runtime/toolchain info:

- Angular CLI: `20.1.6`
- Node: `22.12.0`
- Package Manager: `npm 11.6.1`
- OS: `darwin arm64`

Angular package set:

- Angular: `20.1.7`
- `@angular-devkit/architect`: `0.2001.6`
- `@angular-devkit/core`: `20.1.6`
- `@angular-devkit/schematics`: `20.1.6`
- `@angular/build`: `20.1.6`
- `@angular/cli`: `20.1.6`
- `@schematics/angular`: `20.1.6`
- `rxjs`: `7.8.2`
- `typescript`: `5.8.3`
- `zone.js`: `0.15.1`

## Getting Started

### 1. Install dependencies

```bash
npm ci
```

### 2. Run the app

```bash
npm start
```

The app runs at `http://localhost:4200`.

### 3. Ensure backend is running

Frontend proxy is configured in `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:8013",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

So all frontend calls to `/api/*` are proxied to `http://localhost:8013/api/*`.

## Available Scripts

- `npm start`: start dev server with proxy config
- `npm run build`: production build to `dist/`
- `npm run watch`: development build in watch mode
- `npm test`: unit tests (Karma)

## Auth Flow

1. App startup calls `CsrfService.initCsrf()` to initialize CSRF cookie.
2. User logs in through `POST /api/auth/signin` with credentials.
3. Backend issues auth cookies (HttpOnly/session cookies expected).
4. Protected calls include cookies automatically (`withCredentials: true`).
5. If a request returns `401`, interceptor calls `POST /api/auth/refresh-token`.
6. If refresh succeeds, original request is retried once.
7. If refresh fails, user is redirected to `/login`.

## Backend Contract (Expected)

This frontend expects the backend to provide:

- `GET /api/csrf`
  - returns `{ token, headerName, parameterName }`
  - sets `XSRF-TOKEN` cookie
- `POST /api/auth/signup`
  - body: `{ firstName, lastName, email, password }`
  - response: `{ message }`
  - possible conflict response (`409`):
    - content type: `application/problem+json`
    - body example:
      ```json
      {
        "type": "https://example.com/problems/email-already-taken",
        "title": "Email Already Taken",
        "status": 409,
        "detail": "Email is already taken!",
        "instance": "/api/auth/signup",
        "timestamp": "2026-02-15T16:44:14.780525+02:00"
      }
      ```
- `POST /api/auth/signin`
  - body: `{ email, password }`
  - response: `{ message }`
  - sets auth cookies
- `POST /api/auth/signin` and `POST /api/auth/signup` may return `429`
  - response header: `Retry-After` (seconds or HTTP-date)
  - response body: plain text (for example: `Too many requests`)
- `POST /api/auth/refresh-token`
  - uses refresh cookie to rotate/renew access token cookie
- `POST /api/auth/logout`
  - clears auth cookies
- `GET /api/user`
  - returns current user data for dashboard

## Project Structure

```text
src/
  app/
    core/
      auth.guard.ts
      auth.interceptor.ts
      auth.service.ts
      csrf.service.ts
      validators/password-strength.validator.ts
    features/
      auth/
        login.component.*
        register.component.*
      dashboard/
        dashboard.component.*
    app.config.ts
    app.routes.ts
    app.ts
```

## Notes

- `auth.guard.ts` currently allows navigation and does not block unauthenticated users yet. Route protection is mainly enforced by backend responses plus interceptor handling.
- The project currently includes unit test setup (Karma/Jasmine). No e2e framework is configured by default.
- If frontend and backend are on different origins (not behind the Angular proxy), expose `Retry-After` via CORS (`Access-Control-Expose-Headers: Retry-After`) so the UI can read it.

## License

MIT (see `LICENSE`).
