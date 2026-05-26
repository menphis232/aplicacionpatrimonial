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
  appVersion: string = '3.1.1'; // Version from package.json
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
  ) {}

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
      incidents: `${environment.apiurl}/incidences`,
      securityChecks: `${environment.apiurl}/safety_tours`,
      evaluations: `${environment.apiurl}/vulnerability_evaluations`,
      protections: `${environment.apiurl}/protection_evaluations`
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
  compareFarmTypes = (o1: FarmType, o2: FarmType): boolean => {
    return o1 && o2 ? o1.id === o2.id : o1 === o2;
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
    console.log('=== DEBUGGING FARM DATA ===');
    console.log('User data:', this.usuario);
    
    // Intentar cargar desde localStorage primero
    this.farmTypes = this.farmService.getFarmTypes();
    this.farms = this.farmService.getFarms();
    
    console.log('Farm Types desde localStorage:', this.farmTypes);
    console.log('Farms desde localStorage:', this.farms);
    
    // Si no hay datos en localStorage, cargar desde usuario
    if ((!this.farmTypes || this.farmTypes.length === 0) && this.usuario && this.usuario.farm_types) {
      console.log('Cargando desde usuario...');
      this.farmTypes = [...this.usuario.farm_types];
      this.farms = [...this.usuario.farms];
      
      // Guardar en localStorage
      this.farmService.saveFarmsData(this.farms, this.farmTypes);
      console.log('Datos guardados y cargados desde usuario');
    }
    
    // Cargar selecciones actuales
    this.selectedFarmType = this.farmService.getSelectedFarmType();
    this.selectedFarm = this.farmService.getSelectedFarm();
    
    // Inicializar farms filtradas
    this.updateFilteredFarms();
    
    console.log('FINAL - Farm Types:', this.farmTypes.length, 'Farms:', this.farms.length);
    console.log('=== FIN DEBUG ===');
    
    // Forzar detección de cambios
    setTimeout(() => {
      console.log('Force update - Farm Types disponibles:', this.farmTypes);
    }, 100);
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
    if (this.selectedFarmType) {
      this.filteredFarms = this.farmService.getFarmsByType(this.selectedFarmType.id);
      console.log('Farms filtradas:', this.filteredFarms);
    } else {
      this.filteredFarms = [];
    }
  }
  
  /**
   * Manejar cambio en la selección de farm_type
   */
  onFarmTypeChange(event: any): void {
    const selectedFarmType = event.detail.value as FarmType;
    console.log('Farm Type seleccionado:', selectedFarmType);
    
    if (selectedFarmType) {
      this.farmService.setSelectedFarmType(selectedFarmType);
      // Recargar stats con el nuevo filtro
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
