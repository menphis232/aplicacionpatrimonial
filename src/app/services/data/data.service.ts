import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private apiUrl = (environment.apiurl || '').replace(/\/$/, '');

  constructor(private http: HttpClient) { }

  getFarms(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/farms`);
  }
  typeFarms(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/farms/types`);
  }
  typeIncident(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/types`);
  }
  places(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/places`);
  }
  statusCases(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/status_cases`);
  }
  microBussiness(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/micro_businesses`);
  }
  messurements(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/measurements`);
  }
  incidentsSave(params): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/incidences`,params);
  }
  securityGuards(farmId?: number, page: number = 1, perPage: number = 20, search: string = ''): Observable<any> {
    const farm_id = farmId != null && farmId !== undefined ? Number(farmId) : 2;
    let params = new HttpParams()
      .set('with', 'turn;farm')
      .set('per_page', String(perPage))
      .set('page', String(page))
      .set('sortedBy', 'desc')
      .set('orderBy', 'id')
      .set('farm_id', String(farm_id));

    if (search && search.trim() !== '') {
      // Usar el patrón estándar de búsqueda en este backend
      params = params.set('search', search.trim());
    }

    return this.http.get<any>(`${this.apiUrl}/security_guards`, { params });
  }
  uploadWithProgress(file): Observable<any> {
  
    return this.http.post<void>(`${this.apiUrl}/files`, file);
  }
  delete(apiDelete: string): Observable<any> {

    return this.http.delete(apiDelete)
  }
  listIncident(searchTerm?: string): Observable<any> {
    let url = `${this.apiUrl}/incidences?with=user;measurement;farm_type;farm;files&orderBy=id&sortedBy=desc`;
    
    if (searchTerm && searchTerm.trim() !== '') {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }
    
    return this.http.get<any>(url);
  }
  getEvaluationData(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/instruments/${id}`);
  }
  workSchedule(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/farms/areas/work_schedules`);
  }
  vulnerabilitySave(params): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/vulnerability_evaluations`,params);
  }
  protectionSave(params): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/protection_evaluations`,params);
  }
  areas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/farms/areas?area_type_id=89`);
  }
  listVulnerabilty(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerability_evaluations?with=farm_type;responsible;farm;files&orderBy=id&sortedBy=desc`);
  }
  listProtection(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/protection_evaluations?with=farm`);
  }
  getProtection(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/protection_evaluations/${id}?with=farm`);
  }
  addSecurityCheck(params): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/safety_tours`, params);
  }
  listSafetyTour(
    page: number = 1,
    perPage: number = 20,
    farmId?: number,
    farmTypeId?: number
  ): Observable<any> {
    // Evita traer `files` y `safety_tour_details.files` en el listado:
    // eso carga muchísimos binarios/relaciones y puede disparar "Allowed memory size exhausted".
    // En el listado solo necesitamos farm, created_by_user y el área (para render de la card).
    let params = new HttpParams()
      .set('with', 'farm;created_by_user;safety_tour_details.area')
      .set('orderBy', 'id')
      .set('sortedBy', 'desc')
      .set('per_page', String(perPage))
      .set('page', String(page));

    if (farmId != null) {
      params = params.set('farm_id', String(farmId));
    }
    if (farmTypeId != null) {
      params = params.set('farm_type_id', String(farmTypeId));
    }

    return this.http.get<any>(`${this.apiUrl}/safety_tours`, { params });
  }

  getIncident(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/${id}?with=user;measurement;farm_type;farm;files;department;incidence_type`);
  }
  getVulnerabilityById(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerability_evaluations/${id}?with=farm;responsible;farm_type;building;location_image;files&orderBy=id&sortedBy=desc`);
  }
  getSecurityCheckById(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/safety_tours/${id}?with=farm;created_by_user;safety_tour_details.area;safety_tour_details.files;safety_tour_details.quesses.question;photo;security_guard;files`);
  }

  getSafetyTourQuestions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/catalogs?name=safety_tour_quesses&table_name=safety_tour_quesses`);
  }

  getDepartments(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/catalogs?name=departments&table_name=departments`);
  }

  getAreaById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/areas/${id}`);
  }

  typesEvent(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerability_evaluations/potential_event_types`);
  }
 
  classificationEvent(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerability_evaluations/potential_event_classifications`);
  }

  getAreaWithDetails(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/areas/${id}?with=files;work_schedule;shared_areas`);
  }
}
