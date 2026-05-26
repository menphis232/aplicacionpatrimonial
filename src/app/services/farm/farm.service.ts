import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

export interface FarmType {
  id: number;
  description: string;
  code?: string;
}

export interface Farm {
  id: number;
  name: string;
  code: string;
  farm_type_id?: number;
}

const STORAGE_FARMS = 'farm_service_farms';
const STORAGE_FARM_TYPES = 'farm_service_farm_types';
const STORAGE_SELECTED_FARM_TYPE = 'farm_service_selected_farm_type';
const STORAGE_SELECTED_FARM = 'farm_service_selected_farm';

const API = environment.apiurl;

@Injectable({
  providedIn: 'root'
})
export class FarmService {
  private readonly _selectedFarmType$ = new BehaviorSubject<FarmType | null>(null);
  private readonly _selectedFarm$ = new BehaviorSubject<Farm | null>(null);

  readonly selectedFarmType$ = this._selectedFarmType$.asObservable();
  readonly selectedFarm$ = this._selectedFarm$.asObservable();

  constructor(private http: HttpClient) {
    this.loadSelectionFromStorage();
  }

  /**
   * Carga tipos de planta desde el API (endpoint /farms/types).
   */
  loadFarmTypesFromApi() {
    return this.http.get<any>(`${API}farms/types`);
  }

  /**
   * Carga centros de distribución desde el API (endpoint /farms).
   */
  loadFarmsFromApi() {
    return this.http.get<any>(`${API}farms`);
  }

  /**
   * Carga tipos y farms desde el API y los persiste en localStorage.
   * Útil para refrescar datos o cargar al abrir el selector.
   */
  loadAndSaveFarmsDataFromApi(): Observable<{ farmTypes: FarmType[]; farms: Farm[] }> {
    return forkJoin({
      types: this.loadFarmTypesFromApi(),
      farms: this.loadFarmsFromApi()
    }).pipe(
      map((res: any) => {
        const types = Array.isArray(res.types) ? res.types : (res.types?.data || res.types?.items || []);
        const farmsRaw = Array.isArray(res.farms) ? res.farms : (res.farms?.data || res.farms?.items || []);
        const farmTypes: FarmType[] = types.map((t: any) => ({
          id: t.id,
          description: t.description || t.name || '',
          code: t.code
        }));
        const farms: Farm[] = farmsRaw.map((f: any) => ({
          id: f.id,
          name: f.name || '',
          code: f.code || '',
          farm_type_id: f.farm_type_id ?? f.farm_type?.id
        }));
        this.saveFarmsData(farms, farmTypes);
        return { farmTypes, farms };
      })
    );
  }

  getFarmTypes(): FarmType[] {
    try {
      const raw = localStorage.getItem(STORAGE_FARM_TYPES);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  getFarms(): Farm[] {
    try {
      const raw = localStorage.getItem(STORAGE_FARMS);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  saveFarmsData(farms: Farm[], farmTypes: FarmType[]): void {
    try {
      localStorage.setItem(STORAGE_FARMS, JSON.stringify(farms));
      localStorage.setItem(STORAGE_FARM_TYPES, JSON.stringify(farmTypes));
    } catch (e) {
      console.error('FarmService.saveFarmsData error', e);
    }
  }

  getSelectedFarmType(): FarmType | null {
    return this._selectedFarmType$.getValue();
  }

  getSelectedFarm(): Farm | null {
    return this._selectedFarm$.getValue();
  }

  setSelectedFarmType(farmType: FarmType | null): void {
    this._selectedFarmType$.next(farmType);
    try {
      if (farmType) {
        localStorage.setItem(STORAGE_SELECTED_FARM_TYPE, JSON.stringify(farmType));
      } else {
        localStorage.removeItem(STORAGE_SELECTED_FARM_TYPE);
      }
    } catch (e) {
      console.error('FarmService.setSelectedFarmType storage error', e);
    }
  }

  setSelectedFarm(farm: Farm | null): void {
    this._selectedFarm$.next(farm);
    try {
      if (farm) {
        localStorage.setItem(STORAGE_SELECTED_FARM, JSON.stringify(farm));
      } else {
        localStorage.removeItem(STORAGE_SELECTED_FARM);
      }
    } catch (e) {
      console.error('FarmService.setSelectedFarm storage error', e);
    }
  }

  getFarmsByType(farmTypeId: number): Farm[] {
    const farms = this.getFarms();
    return farms.filter(f => f.farm_type_id === farmTypeId || (f as any).farm_type?.id === farmTypeId);
  }

  getSelectedIds(): { farm_id?: number; farm_type_id?: number } {
    const farmType = this._selectedFarmType$.getValue();
    const farm = this._selectedFarm$.getValue();
    const ids: { farm_id?: number; farm_type_id?: number } = {};
    if (farmType) ids.farm_type_id = farmType.id;
    if (farm) ids.farm_id = farm.id;
    return ids;
  }

  private loadSelectionFromStorage(): void {
    try {
      const rawType = localStorage.getItem(STORAGE_SELECTED_FARM_TYPE);
      if (rawType) {
        const t = JSON.parse(rawType);
        if (t && t.id != null) this._selectedFarmType$.next(t);
      }
      const rawFarm = localStorage.getItem(STORAGE_SELECTED_FARM);
      if (rawFarm) {
        const f = JSON.parse(rawFarm);
        if (f && f.id != null) this._selectedFarm$.next(f);
      }
    } catch {
      // ignore
    }
  }
}
