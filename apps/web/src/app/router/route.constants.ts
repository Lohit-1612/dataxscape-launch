export type AppRoute = 'site' | 'admin' | 'remote' | 'timer';

export const ROUTES = {
  HOME: '/',
  ADMIN: '/admin',
  REMOTE: '/remote',
  TIMER: '/timer',
} as const;
