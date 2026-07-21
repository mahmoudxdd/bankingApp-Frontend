import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';

import {
  catchError,
  switchMap,
  throwError
} from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isLogin = req.url.includes('/auth/login');
  const isRegister = req.url.includes('/auth/register');
  const isVerifyOtp = req.url.includes('/auth/verify-otp');
  const isRefresh = req.url.includes('/auth/refresh');

  const isPublicAuthRequest =
    isLogin ||
    isRegister ||
    isVerifyOtp ||
    isRefresh;

  const accessToken = authService.getAccessToken();

  const requestToSend =
    accessToken && !isPublicAuthRequest
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${accessToken}`
          }
        })
      : req;

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      const refreshToken = authService.getRefreshToken();

      if (
        error.status === 401 &&
        !isPublicAuthRequest &&
        refreshToken
      ) {
        return authService.refresh().pipe(
          switchMap((response) => {
            const newAccessToken = response.accessToken;
            const newRefreshToken =
              response.refreshToken ?? refreshToken;

            if (!newAccessToken) {
              authService.clearTokens();
              router.navigate(['/login']);

              return throwError(
                () => new Error('Access token absent après refresh')
              );
            }

            authService.setTokens(
              newAccessToken,
              newRefreshToken
            );

            const retryRequest = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newAccessToken}`
              }
            });

            return next(retryRequest);
          }),

          catchError((refreshError: HttpErrorResponse) => {
            authService.clearTokens();
            router.navigate(['/login']);

            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};