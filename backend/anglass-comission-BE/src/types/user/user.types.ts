export type RegisterUserPayload = {
  firstName: string;
  lastName?: string | null;
  email: string;
  password: string;
};

export type LoginUserPayload = {
  email: string;
  password: string;
};

export type AuthenticatedUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  isActive: boolean;
  role: 'admin' | 'employee';
};
