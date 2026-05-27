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
   * Planta (catálogo farm_types) de un CeDis: solo columna `farm_type_id` o relación `farm_type`.
   * No usar type_id / pivot / cost_center: suelen ser otros catálogos y hacen que muchos CeDis
   * “coincidan” con la misma planta (p. ej. Cuauhtémoc) aunque sean de Los Mochis.
   */
  private resolveFarmTypeIdFromAny(f: any): number | undefined {
    if (f == null) {
      return undefined;
    }
    const tryNum = (v: any): number | undefined => {
      if (v == null || v === '') {
        return undefined;
      }
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : undefined;
    };
    return tryNum(f.farm_type_id) ?? tryNum(f?.farm_type?.id);
  }

  /** id de planta desde ion-select (objeto FarmType, número o string). */
  coerceFarmTypeId(selected: FarmType | number | string | null | undefined): number | undefined {
    if (selected == null) {
      return undefined;
    }
    if (typeof selected === 'number') {
      return Number.isFinite(selected) && selected > 0 ? selected : undefined;
    }
    if (typeof selected === 'string') {
      const n = Number(String(selected).trim());
      return Number.isFinite(n) && n > 0 ? n : undefined;
    }
    const n = Number((selected as FarmType).id);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }

  /** Persistir solo campos planos; elimina relaciones anidadas que rompen el filtro por planta. */
  private normalizeFarmForStorage(f: any): Farm {
    const id = Number(f?.id);
    return {
      id,
      name: f?.name || '',
      code: f?.code || '',
      farm_type_id: this.resolveFarmTypeIdFromAny(f),
    };
  }

  private getUserAssignments(): { farmTypes: FarmType[]; farms: Farm[] } {
    try {
      const raw = localStorage.getItem('user');
      const user = raw ? JSON.parse(raw) : null;
      const farmTypesRaw = Array.isArray(user?.farm_types) ? user.farm_types : [];
      const farmsRaw = Array.isArray(user?.farms) ? user.farms : [];

      const farmTypes: FarmType[] = farmTypesRaw
        .map((t: any) => ({
          id: Number(t?.id),
          description: t?.description || t?.name || '',
          code: t?.code
        }))
        .filter((t: FarmType) => Number.isFinite(t.id));

      const farms: Farm[] = farmsRaw
        .map((f: any) => this.normalizeFarmForStorage(f))
        .filter((f: Farm) => Number.isFinite(f.id));

      return { farmTypes, farms };
    } catch {
      return { farmTypes: [], farms: [] };
    }
  }

  private buildFarmTypesFromFarms(farms: Farm[]): FarmType[] {
    const mapByType = new Map<number, FarmType>();
    farms.forEach((farm: Farm) => {
      const typeId = Number(farm.farm_type_id);
      if (!Number.isFinite(typeId) || mapByType.has(typeId)) {
        return;
      }
      mapByType.set(typeId, {
        id: typeId,
        description: `Tipo ${typeId}`,
      });
    });
    return Array.from(mapByType.values());
  }

  private applyUserScope(apiFarmTypes: FarmType[], apiFarms: Farm[]): { farmTypes: FarmType[]; farms: Farm[] } {
    const assignments = this.getUserAssignments();
    const assignedFarms = assignments.farms;
    const assignedFarmTypes = assignments.farmTypes;

    if (assignedFarms.length === 0 && assignedFarmTypes.length === 0) {
      return { farmTypes: apiFarmTypes, farms: apiFarms };
    }

    const allowedFarmIds = new Set<number>(assignedFarms.map((f) => Number(f.id)).filter((id) => Number.isFinite(id)));
    const allowedTypeIds = new Set<number>(
      [
        ...assignedFarmTypes.map((t) => Number(t.id)),
        ...assignedFarms.map((f) => this.resolveFarmTypeIdFromAny(f)).filter((id): id is number => id != null),
      ].filter((id) => Number.isFinite(id))
    );

    const farmsFromApi = Array.isArray(apiFarms) ? apiFarms : [];
    let scopedFarms: Farm[] = [];
    if (farmsFromApi.length > 0) {
      scopedFarms = farmsFromApi.filter((f) => allowedFarmIds.has(Number(f.id)));
    }
    if (scopedFarms.length === 0) {
      scopedFarms = assignedFarms;
    }

    const typesFromApi = Array.isArray(apiFarmTypes) ? apiFarmTypes : [];
    let scopedFarmTypes: FarmType[] = [];
    if (typesFromApi.length > 0) {
      scopedFarmTypes = typesFromApi.filter((t) => allowedTypeIds.has(Number(t.id)));
    }
    if (scopedFarmTypes.length === 0) {
      scopedFarmTypes = assignedFarmTypes.length > 0 ? assignedFarmTypes : this.buildFarmTypesFromFarms(scopedFarms);
    }

    // Plantas asignadas al usuario que no vengan en /farms/types (catálogo parcial, caché, etc.)
    const seenTypeIds = new Set(scopedFarmTypes.map((t) => Number(t.id)));
    for (const t of assignedFarmTypes) {
      const id = Number(t.id);
      if (!Number.isFinite(id) || !allowedTypeIds.has(id)) {
        continue;
      }
      if (!seenTypeIds.has(id)) {
        seenTypeIds.add(id);
        scopedFarmTypes.push({
          id,
          description: t.description || (t as any).name || `Planta ${id}`,
          code: t.code,
        });
      }
    }

    // Si falta tipo, completar desde el catálogo API por id (un solo tid coherente con resolve)
    scopedFarms = scopedFarms.map((f) => {
      if (this.resolveFarmTypeIdFromAny(f) != null) {
        return f;
      }
      const match = farmsFromApi.find((a) => Number(a.id) === Number(f.id));
      if (!match) {
        return f;
      }
      const tid = this.resolveFarmTypeIdFromAny(match);
      return tid != null ? { ...f, farm_type_id: tid } : f;
    });

    scopedFarms = scopedFarms.map((f) => this.normalizeFarmForStorage(f));

    return { farmTypes: scopedFarmTypes, farms: scopedFarms };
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
        const farmTypesRaw: FarmType[] = types.map((t: any) => ({
          id: Number(t.id),
          description: t.description || t.name || '',
          code: t.code,
        }));
        const farmsMapped: Farm[] = farmsRaw.map((f: any) => this.normalizeFarmForStorage(f));
        const scoped = this.applyUserScope(farmTypesRaw, farmsMapped);
        this.saveFarmsData(scoped.farms, scoped.farmTypes);
        return scoped;
      })
    );
  }

  loadFromUserStorage(): { farmTypes: FarmType[]; farms: Farm[] } {
    const assignments = this.getUserAssignments();
    const farmTypes = assignments.farmTypes.length > 0
      ? assignments.farmTypes
      : this.buildFarmTypesFromFarms(assignments.farms);
    const farms = assignments.farms;
    this.saveFarmsData(farms, farmTypes);
    return { farmTypes, farms };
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
      const cleanedFarms = (farms || []).map((f) => this.normalizeFarmForStorage(f));
      const cleanedTypes = (farmTypes || [])
        .map((t) => ({
          id: Number(t.id),
          description: t.description || '',
          code: t.code,
        }))
        .filter((t) => Number.isFinite(t.id));
      localStorage.setItem(STORAGE_FARMS, JSON.stringify(cleanedFarms));
      localStorage.setItem(STORAGE_FARM_TYPES, JSON.stringify(cleanedTypes));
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
    let next: FarmType | null = farmType;
    if (farmType) {
      const id = this.coerceFarmTypeId(farmType);
      if (!id) {
        next = null;
      } else {
        const fromList = this.getFarmTypes().find((t) => Number(t.id) === id);
        next =
          fromList ??
          ({
            id,
            description: (farmType as FarmType).description || `Planta ${id}`,
          } as FarmType);
      }
    }
    this._selectedFarmType$.next(next);
    try {
      if (next) {
        localStorage.setItem(STORAGE_SELECTED_FARM_TYPE, JSON.stringify(next));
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

  getFarmsByType(farmTypeId: number | string): Farm[] {
    const selectedTypeId = Number(farmTypeId);
    if (!Number.isFinite(selectedTypeId) || selectedTypeId <= 0) {
      return [];
    }
    const farms = this.getFarms();
    return farms.filter((f: any) => this.resolveFarmTypeIdFromAny(f) === selectedTypeId);
  }

  getSelectedIds(): { farm_id?: number; farm_type_id?: number } {
    const farmType = this._selectedFarmType$.getValue();
    const farm = this._selectedFarm$.getValue();
    const ids: { farm_id?: number; farm_type_id?: number } = {};
    const tid = this.coerceFarmTypeId(farmType as any);
    if (tid != null) {
      ids.farm_type_id = tid;
    }
    if (farm) {
      ids.farm_id = farm.id;
    }
    return ids;
  }

  private loadSelectionFromStorage(): void {
    try {
      const rawType = localStorage.getItem(STORAGE_SELECTED_FARM_TYPE);
      if (rawType) {
        const t = JSON.parse(rawType);
        const id = this.coerceFarmTypeId(t);
        if (id != null) {
          this._selectedFarmType$.next({
            id,
            description: t?.description || '',
            code: t?.code,
          });
        }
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
