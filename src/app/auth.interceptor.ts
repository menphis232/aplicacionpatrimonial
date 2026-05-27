/**
 * AuthInterceptor - banking_JEANLOGISTICS
 * Añade header Authorization: Bearer <token> a todas las peticiones excepto auth/login.
 * Sin dependencias (FarmService quitado) para evitar que el HttpClient no pase por este interceptor.
 * También reporta errores HTTP por correo vía ErrorReportService.
 */
import { Injectable, Injector } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ErrorReportService } from './services/error-report/error-report.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private injector: Injector) {}

  /** Reporta el error por correo de forma lazy para evitar dependencia circular */
  private reportError(err: unknown, req: HttpRequest<unknown>): void {
    try {
      const svc = this.injector.get(ErrorReportService, null);
      if (svc) {
        svc.report(err, req.body, `${req.method} ${req.url}`);
      }
    } catch (e) {
      console.warn('[AuthInterceptor] No se pudo enviar reporte de error', e);
    }
  }

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const isLogin = req.url.includes('auth/login');
    const isErrorReport = req.url.includes('error-report'); // Evitar bucle infinito
    const token = (localStorage.getItem('token') || '').trim();

    if (isLogin || !token) {
      return next.handle(req).pipe(
        catchError((err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
          if (!isLogin && !isErrorReport) { this.reportError(err, req); }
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
        if (!isErrorReport) { this.reportError(err, req); }
        return throwError(() => err);
      })
    );
  }

}
