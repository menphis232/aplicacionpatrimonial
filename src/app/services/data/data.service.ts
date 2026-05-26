import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
  securityGuards(farmId?: number): Observable<any> {
    const farm_id = farmId || 2; // Usar farm_id dinámico o 2 como fallback
    return this.http.get<any>(`${this.apiUrl}/security_guards?with=turn&per_page=9&sortedBy=desc&orderBy=id&farm_id=${farm_id}`);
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
    return this.http.post<any>(`${this.apiUrl}/safety_tours`,params);
  }
  listSafetyTour(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/safety_tours?with=farm;created_by_user;safety_tour_details.area;safety_tour_details.files;files&orderBy=id&sortedBy=desc`);
  }

  getIncident(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/incidences/${id}?with=user;measurement;farm_type;farm;files;department;incidence_type`);
  }
  getVulnerabilityById(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerability_evaluations/${id}?with=farm;responsible;farm_type;building;location_image;files&orderBy=id&sortedBy=desc`);
  }
  getSecurityCheckById(id): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/safety_tours/${id}?with=safety_tour_details.quesses;photo;security_guard`);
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
