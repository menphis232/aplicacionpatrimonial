import { Injectable } from '@angular/core';
import { Observable, finalize, switchMap, of, map, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
// import { MatPagination } from 'src/app/shared/mat-pagination/models/mat-pagination';
// import { PaginateResponseType } from 'src/app/shared/mat-pagination/interfaces/paginate-response.interface';

@Injectable({
  providedIn: 'root'
})
export class ProtectionService {
  api=environment.apiurl
   /**
     * Prefix endpoint
     */
   private prefix: string = "protection_evaluations";

   /**
    * Data Behaviour
    */
   private _patients: BehaviorSubject<any[]> = new BehaviorSubject([]);
 
 
   constructor(
     private http: HttpClient
   ) { }
 
   // -----------------------------------------------------------------------------------------------------
   // @ Accessors
   // -----------------------------------------------------------------------------------------------------
 
   /**
    * Getter for collaborators
    */
   get patients$(): Observable<any[]> {
     return this._patients.asObservable();
   }
 
   // -----------------------------------------------------------------------------------------------------
   // @ Public methods
   // -----------------------------------------------------------------------------------------------------
 
 
   list(paginator): void {
 
     paginator.isLoading = true;
 
     this.http.get(`${this.api}${this.prefix}`, { params: paginator.httpParams() })
       .pipe(
         finalize(() => paginator.isLoading = false)
       )
       .subscribe((response:any) => {
         paginator.update(response)
         this._patients.next(response.data)
       })
 
   }
 
 
   show(id: string) {
     return this.http.get(`${this.api}${this.prefix}/${id}?with=farm;createdBy;responses.section;responses.answer`)
       .pipe(
         map((response: any) => response)
       );
   }
 
   /**
  * Guardar/Actualizar
  * 
  * @param data Data
  * @returns 
  */
   store(data: any): Observable<any> {
 
     return of(null).pipe(
       switchMap(() => {
 
         if (data.id)
           return this.http.put(`${this.api}${this.prefix}/${data.id}`, data);
 
         return this.http.post(`${this.api}${this.prefix}`, data);
 
       }),
     )
   }
 
   /**
    * Eliminar proyecto
    * 
    * @param {number} id 
    * @returns 
    */
   delete(id: string) {
     return this.http.delete(`${this.api}${this.prefix}/${id}`);
   }
 
    /**
    * Descargar archivo
    * 
    * @param {number} id 
    * @returns 
    */
    download(id: string) {
     return this.http.delete(`${this.api}${this.prefix}/${id}`);
   }

   /**
    * Obtener las respuestas seleccionadas por el usuario para una evaluación de protección
    * 
    * @param {string} id ID de la evaluación de protección
    * @returns Observable con las respuestas seleccionadas
    */
   getUserAnswers(id: string): Observable<any> {
     return this.http.get(`${this.api}${this.prefix}/${id}/answers`)
       .pipe(
         map((response: any) => response.data || [])
       );
   }

   getRrecorridos(params?: {
    
   }): Observable<any> {
      
      
       return this.http.get(`${this.api}${this.prefix}`, {
          //  params: { type: typeCenter,orderBy:'id',sortedBy:'desc', ...params },
       });
       // this.http
       //     .get('safety_tours', {
       //         params: { type: typeCenter, ...params },
       //     })
       //     .subscribe({
       //         next: (evaluations) => {
       //             if (evaluations['data']) {
       //                 this.securityTour.next(evaluations);
       //             }
       //         },
       //         error: (error) => {
       //             console.log(error);
       //         },
       //         complete: () => {
       //             this.loader.hide();
       //         },
       //     });
   }
 
 }
 
