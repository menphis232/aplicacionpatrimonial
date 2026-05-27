import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface PendingTour {
  id: string;
  farm_name: string;
  farm_id: number;
  progress_percentage: number;
  areas_scanned: number;
  security_guard_id: number;
  security_guard_name: string;
  created_at: string;
  last_updated: string;
  form_data: any;
  DataAreas: any[];
  arregloFoto: any[];
  startTime: string;
  currentAreaIndex: number;
  dataInicial: any;
  dataGuardia: any;
}

const STORAGE_KEY = 'pending_tours';

@Injectable({
  providedIn: 'root'
})
export class PendingToursService {
  private tours$ = new BehaviorSubject<PendingTour[]>(this.readFromStorage());

  constructor() {}

  getPendingTours(): Observable<PendingTour[]> {
    this.tours$.next(this.readFromStorage());
    return this.tours$.asObservable();
  }

  getPendingTourById(id: string): PendingTour | null {
    const tours = this.readFromStorage();
    return tours.find(t => t.id === id) || null;
  }

  savePendingTour(tour: PendingTour): void {
    if (!tour.id || !String(tour.id).trim()) {
      tour.id = this.generateId();
    }
    const tours = this.readFromStorage();
    const idx = tours.findIndex(t => t.id === tour.id);
    tour.last_updated = new Date().toISOString();
    if (idx >= 0) {
      tours[idx] = tour;
    } else {
      tours.push(tour);
    }
    this.writeToStorage(tours);
    this.tours$.next(tours);
  }

  deletePendingTour(tourId: string): boolean {
    const tours = this.readFromStorage();
    const filtered = tours.filter(t => t.id !== tourId);
    if (filtered.length === tours.length) return false;
    this.writeToStorage(filtered);
    this.tours$.next(filtered);
    return true;
  }

  generateId(): string {
    return `tour_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private readFromStorage(): PendingTour[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private writeToStorage(tours: PendingTour[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tours));
    } catch (e) {
      console.error('Error guardando tours pendientes:', e);
    }
  }
}
