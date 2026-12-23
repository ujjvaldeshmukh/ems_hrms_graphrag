import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('hr_jwt_token');

  const clonedRequest = req.clone({
    setHeaders: {
      'Content-Type': 'application/json',
      'X-Demo-Mode': 'true', // Allows local testing without manual JWT generation
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  return next(clonedRequest);
};