import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface PendingTour {
  id: number | string;
  farm_name: string;
  progress_percentage: number;
  areas_scanned: number;
  security_guard_name: string;
  form_data: {
    farm_id: number;
    security_guard_id: number;
  };
}

const STORAGE_KEY = 'pending_tours';

@Injectable({
  providedIn: 'root'
})
export class PendingToursService {

  constructor() {}

  getPendingTours(): Observable<PendingTour[]> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return of([]);
      const data = JSON.parse(raw);
      return of(Array.isArray(data) ? data : []);
    } catch {
      return of([]);
    }
  }

  deletePendingTour(tourId: number | string): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const tours: PendingTour[] = JSON.parse(raw);
      const filtered = tours.filter(t => t.id !== tourId && String(t.id) !== String(tourId));
      if (filtered.length === tours.length) return false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch {
      return false;
    }
  }
}
