import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => 
  {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isLogin = req.url.includes('/auth/login');
  const isRegister = req.url.includes('/auth/register');
  const isVerifyOtp = req.url.includes('/auth/verify-otp');
  const isRefresh = req.url.includes('/auth/refresh');

  const isAuthRequest = isLogin || isRegister || isVerifyOtp || isRefresh;

  const token = authService.getAccessToken();

  const authReq = token && !isAuthRequest
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status === 401 && !isAuthRequest && authService.getRefreshToken()) {
        return authService.refresh().pipe(
          switchMap((response: any) => {
            authService.setTokens(response.accessToken, response.refreshToken);

            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${response.accessToken}`
              }
            });

            return next(retryReq);
          }),
          catchError(() => {
            authService.clearTokens();
            router.navigate(['/login']);
            return throwError(() => error);
          })
        );
      }

      return throwError(() => error);
    })
  );
};