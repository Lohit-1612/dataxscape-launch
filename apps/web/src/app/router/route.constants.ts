export type AppRoute = 'site' | 'admin' | 'remote';

export const ROUTES = {
  HOME: '/',
  ADMIN: '/admin',
  REMOTE: '/remote',
} as const;
