import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem('inventory-auth');
  if (!raw) return next(request);
  try {
    const token = (JSON.parse(raw) as { token?: string }).token;
    return next(token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request);
  } catch { return next(request); }
};
