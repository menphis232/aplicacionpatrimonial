import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ErrorReportService {

  private apiUrl = (environment.apiurl || '').replace(/\/$/, '');

  constructor(private http: HttpClient) {}

  /**
   * Envía un reporte de error al backend para que lo reenvíe por correo.
   * @param error  El error capturado (HttpErrorResponse u otro)
   * @param payload El objeto/JSON que se intentó enviar en la petición (opcional)
   * @param context Contexto adicional: nombre de la acción, ruta, etc.
   */
  report(error: any, payload?: any, context?: string): void {
    try {
      const errorBody = {
        to: 'menphisj@gmail.com',
        context: context || 'Sin contexto',
        request_payload: payload ?? null,
        error_status: error?.status ?? null,
        error_statusText: error?.statusText ?? null,
        error_message: error?.message ?? String(error),
        error_body: error?.error ?? null,
        timestamp: new Date().toISOString(),
        url: error?.url ?? null,
      };

      // Llamada fire-and-forget: no manejamos el resultado para no entrar en bucle
      this.http.post(`${this.apiUrl}/error-report`, errorBody).subscribe({
        next: () => console.log('[ErrorReportService] Reporte enviado'),
        error: (e) => console.warn('[ErrorReportService] No se pudo enviar el reporte de error', e),
      });
    } catch (e) {
      console.warn('[ErrorReportService] Excepción al preparar reporte', e);
    }
  }
}
