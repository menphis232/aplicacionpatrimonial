/**
 * AuthInterceptor - banking_JEANLOGISTICS
 * Añade header Authorization: Bearer <token> a todas las peticiones excepto auth/login.
 * Sin dependencias (FarmService quitado) para evitar que el HttpClient no pase por este interceptor.
 */
import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const isLogin = req.url.includes('auth/login');
    const token = (localStorage.getItem('token') || '').trim();

    if (isLogin || !token) {
      return next.handle(req).pipe(
        catchError((err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
          return throwError(() => err);
        })
      );
    }

    const reqWithAuth = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });

    return next.handle(reqWithAuth).pipe(
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
        return throwError(() => err);
      })
    );
  }
  
}
