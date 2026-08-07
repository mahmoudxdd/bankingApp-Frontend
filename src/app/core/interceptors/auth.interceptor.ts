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

  console.log('ACCESS TOKEN:', accessToken);
  console.log('REQUEST URL:', req.url);
  console.log('PUBLIC REQUEST:', isPublicAuthRequest);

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
      console.error('HTTP request failed');
      console.error('URL:', req.url);
      console.error('Status:', error.status);
      console.error('Body:', error.error);

      const refreshToken = authService.getRefreshToken();

      if (
        error.status === 401 &&
        !isPublicAuthRequest &&
        refreshToken
      ) {
        return authService.refresh().pipe(

          /*
           * Ce catchError traite uniquement
           * l’échec de la requête refresh.
           */
          catchError((refreshError: HttpErrorResponse) => {
            console.error('Refresh token failed');
            console.error('Status:', refreshError.status);
            console.error('Body:', refreshError.error);

            authService.clearTokens();
            router.navigate(['/login']);

            return throwError(() => refreshError);
          }),

          switchMap((response) => {
            const newAccessToken = response.accessToken;

            const newRefreshToken =
              response.refreshToken ?? refreshToken;

            if (!newAccessToken) {
              authService.clearTokens();
              router.navigate(['/login']);

              return throwError(
                () => new Error(
                  'Access token absent après refresh'
                )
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
          })
        );
      }

      return throwError(() => error);
    })
  );
};