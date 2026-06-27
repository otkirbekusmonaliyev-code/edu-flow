import type { Role } from './role.types';

export type { Role };

export interface User {
  id: string;

  email: string;

  firstName: string;

  lastName: string;

  phone: string;

  role: Role;

  isActive: boolean;

  createdAt: string;
}

export interface JwtPayload {
  sub: string;

  email: string;

  role: Role;

  exp: number;

  iat: number;
}