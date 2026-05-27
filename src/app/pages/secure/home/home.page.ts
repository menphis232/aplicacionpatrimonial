import { Component, OnInit, OnDestroy } from '@angular/core';
import { Device } from '@capacitor/device';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { forkJoin, Subscription } from 'rxjs';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { FarmService, Farm, FarmType } from 'src/app/services/farm/farm.service';
import { FarmSelectorService } from 'src/app/services/farm-selector/farm-selector.service';

// Registramos el locale español
registerLocaleData(localeEs, 'es');

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {
  content_loaded: boolean = false;
  usuario: any;
  deviceInfo: any = {};
  appVersion: string = '3.3.3'; // Version from package.json
  stats: any = {
    incidents: 0,
    vulnerabilities: 0,
    security_checks: 0,
    evaluations: 0
  };

  // Farm selection variables
  farmTypes: FarmType[] = [];
  farms: Farm[] = [];
  filteredFarms: Farm[] = [];
  selectedFarmType: FarmType | null = null;
  selectedFarm: Farm | null = null;

  // Subscriptions
  private subscriptions = new Subscription();

  // Farm selector properties
  hasActiveSelection = false;
  currentSelectionSummary = '';

  quickActions = [
    {
      title: 'Incidentes',
      description: 'Registrar nuevo incidente',
      icon: 'alert-circle-outline',
      route: '../incident'
    },
    {
      title: 'Vulnerabilidad',
      description: 'Nueva evaluación',
      icon: 'bandage-outline',
      route: '../list-vulnerability'
    },
    {
      title: 'Puntos Vulnerables',
      description: 'Gestionar puntos de vulnerabilidad',
      icon: 'warning-outline',
      route: '../vulnerability-points'
    },
    {
      title: 'Recorridos',
      description: 'Iniciar recorrido',
      icon: 'walk-outline',
      route: '../security-check'
    },
    {
      title: 'Protección',
      description: 'Nueva evaluación',
      icon: 'shield-checkmark-outline',
      route: '../list-protection'
    }
  ];

  constructor(
    private router: Router,
    private http: HttpClient,
    private farmService: FarmService,
    private farmSelectorService: FarmSelectorService
  ) { }

  ngOnInit() {
    const userString = localStorage.getItem('user');
    this.usuario = userString ? JSON.parse(userString) : null;
    this.getDeviceInfo();
    this.loadStats();
    this.initializeFarmData();
    this.subscribeToFarmChanges();
    this.updateSelectionInfo();

    setTimeout(() => {
      this.content_loaded = true;
    }, 1000);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  async getDeviceInfo() {
    const info = await Device.getInfo();
    this.deviceInfo = info;
  }

  getCurrentDate() {
    return new Date();
  }

  loadStats() {
    const endpoints = {
      incidents: `${environment.apiurl}incidences`,
      securityChecks: `${environment.apiurl}safety_tours`,
      evaluations: `${environment.apiurl}vulnerability_evaluations`,
      protections: `${environment.apiurl}protection_evaluations`,
    };

    forkJoin({
      incidents: this.http.get(endpoints.incidents),
      securityChecks: this.http.get(endpoints.securityChecks),
      evaluations: this.http.get(endpoints.evaluations),
      protections: this.http.get(endpoints.protections)
    }).subscribe({
      next: (response: any) => {
        console.log('Response:', response);
        this.stats = {
          incidents: Array.isArray(response.incidents) ? response.incidents.length : 0,
          security_checks: Array.isArray(response.securityChecks) ? response.securityChecks.length : 0,
          evaluations: Array.isArray(response.evaluations) ? response.evaluations.length : 0,
          vulnerabilities: Array.isArray(response.protections) ? response.protections.length : 0
        };
      },
      error: (error) => {
        console.error('Error cargando estadísticas:', error);
      }
    });
  }

  navigateToVulnerabilityPoints() {
    this.router.navigate(['/vulnerability-points']);
  }

  /**
   * Función de comparación para farm types
   */
  compareFarmTypes = (o1: FarmType | number | string | null, o2: FarmType | number | string | null): boolean => {
    const a = this.farmService.coerceFarmTypeId(o1 as any);
    const b = this.farmService.coerceFarmTypeId(o2 as any);
    return a != null && b != null && a === b;
  }

  /**
   * Función de comparación para farms
   */
  compareFarms = (o1: Farm, o2: Farm): boolean => {
    return o1 && o2 ? o1.id === o2.id : o1 === o2;
  }

  /**
   * Abrir modal de selección de farm profesional
   */
  async openFarmSelector(): Promise<void> {
    const success = await this.farmSelectorService.selectFarm();

    if (success) {
      console.log('Selección actualizada exitosamente');
      // Recargar stats con los nuevos filtros
      this.loadStats();
    }
  }

  /**
   * Actualizar información de selección para el header
   */
  private updateSelectionInfo(): void {
    const info = this.farmSelectorService.getCurrentSelectionInfo();
    this.hasActiveSelection = info.hasSelection;

    // Crear resumen corto para el header
    if (info.farmType && info.farm) {
      this.currentSelectionSummary = `${info.farm.name} (${info.farm.code})`;
    } else if (info.farmType) {
      this.currentSelectionSummary = info.farmType.description;
    } else {
      this.currentSelectionSummary = '';
    }
  }

  /**
   * Inicializar datos de farms y farm_types
   */
  private initializeFarmData(): void {
    // Normalizar ids y farm_type_id desde user (no copiar raw: rompe el filtro por tipo en Home)
    if (
      this.usuario &&
      ((Array.isArray(this.usuario.farms) && this.usuario.farms.length > 0) ||
        (Array.isArray(this.usuario.farm_types) && this.usuario.farm_types.length > 0))
    ) {
      this.farmService.loadFromUserStorage();
    }

    this.farmTypes = this.farmService.getFarmTypes();
    this.farms = this.farmService.getFarms();

    // Enriquecer con API (farm_type_id completo en catálogo) y re-aplicar scope L2
    this.subscriptions.add(
      this.farmService.loadAndSaveFarmsDataFromApi().subscribe({
        next: (scoped) => {
          this.farmTypes = scoped.farmTypes;
          this.farms = scoped.farms;
          const sel = this.farmService.getSelectedFarmType();
          const sid = this.farmService.coerceFarmTypeId(sel as any);
          if (
            sid != null &&
            !scoped.farmTypes.some((t) => Number(t.id) === sid)
          ) {
            this.farmService.setSelectedFarmType(null);
            this.farmService.setSelectedFarm(null);
            this.selectedFarmType = null;
            this.selectedFarm = null;
          }
          this.updateFilteredFarms();
        },
        error: () => {
          // Se mantiene lo cargado desde usuario / localStorage
        },
      })
    );

    this.selectedFarmType = this.farmService.getSelectedFarmType();
    this.selectedFarm = this.farmService.getSelectedFarm();
    const tidInit = this.farmService.coerceFarmTypeId(this.selectedFarmType as any);
    if (tidInit != null && !this.farmTypes.some((t) => Number(t.id) === tidInit)) {
      this.farmService.setSelectedFarmType(null);
      this.farmService.setSelectedFarm(null);
      this.selectedFarmType = null;
      this.selectedFarm = null;
    }
    this.updateFilteredFarms();
  }

  /**
   * Suscribirse a cambios en las selecciones de farm
   */
  private subscribeToFarmChanges(): void {
    // Suscribirse a cambios en farm_type seleccionado
    this.subscriptions.add(
      this.farmService.selectedFarmType$.subscribe(farmType => {
        this.selectedFarmType = farmType;
        this.updateFilteredFarms();
        this.updateSelectionInfo();
      })
    );

    // Suscribirse a cambios en farm seleccionado
    this.subscriptions.add(
      this.farmService.selectedFarm$.subscribe(farm => {
        this.selectedFarm = farm;
        this.updateSelectionInfo();
      })
    );
  }

  /**
   * Actualizar farms filtradas basado en el farm_type seleccionado
   */
  private updateFilteredFarms(): void {
    const typeId = this.farmService.coerceFarmTypeId(this.selectedFarmType as any);
    if (typeId != null) {
      this.filteredFarms = this.farmService.getFarmsByType(typeId);
    } else {
      this.filteredFarms = [];
    }
  }

  /**
   * Manejar cambio en la selección de farm_type
   */
  onFarmTypeChange(event: any): void {
    const raw = event.detail.value as FarmType | number | string | null;
    const id = this.farmService.coerceFarmTypeId(raw as any);
    const next =
      id != null
        ? this.farmTypes.find((t) => Number(t.id) === id) ?? { id, description: String(id) }
        : null;

    if (next) {
      this.farmService.setSelectedFarm(null);
      this.selectedFarm = null;
      this.farmService.setSelectedFarmType(next);
      this.selectedFarmType = next;
      this.updateFilteredFarms();
      this.loadStats();
    }
  }

  /**
   * Manejar cambio en la selección de farm
   */
  onFarmChange(event: any): void {
    const selectedFarm = event.detail.value as Farm;
    console.log('Farm seleccionado:', selectedFarm);

    if (selectedFarm) {
      this.farmService.setSelectedFarm(selectedFarm);
      // Recargar stats con el nuevo filtro
      this.loadStats();
    }
  }
}
