export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthMessageResponse {
  message: string;
}

export interface JwtResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInMs: number;
  email: string;
}
