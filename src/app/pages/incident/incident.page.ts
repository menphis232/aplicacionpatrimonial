import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActionSheetController, NavController } from '@ionic/angular';
import { DataService } from 'src/app/services/data/data.service';
import { Router } from '@angular/router';
import { FarmSelectorService } from 'src/app/services/farm-selector/farm-selector.service';
import { FarmService } from 'src/app/services/farm/farm.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-incident',
  templateUrl: './incident.page.html',
  styleUrls: ['./incident.page.scss'],
})
export class IncidentPage implements OnInit, OnDestroy {
  incidents
  content_loaded: boolean = false;
  searchTerm: string = '';
  filteredIncidents = [];
  allIncidents = [];
  
  // Farm selector properties
  hasActiveSelection = false;
  currentSelectionSummary = '';
  private subscriptions = new Subscription();
  private intervalId: any = null;

  constructor(
    private actionSheetController: ActionSheetController, 
    private navCtrl: NavController,
    private dataService:DataService, 
    private router: Router,
    private farmSelectorService: FarmSelectorService,
    private farmService: FarmService
  ) { }

  ngOnInit() {
    // Aquí cargarías los datos de tus incidentes, por ejemplo desde un servicio
    this.updateSelectionInfo();
    this.subscribeToFarmChanges();
    this.loadIncident();
  }
  
  ngOnDestroy() {
    // Limpiar suscripciones
    if (this.subscriptions) {
      this.subscriptions.unsubscribe();
    }
    // Limpiar intervalo si existe
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
  ionViewDidEnter() {
    // Este código se ejecutará cada vez que se muestre la vista
    this.loadIncident();
  }
 

  selectAction() {
    this.navCtrl.navigateForward('/incident-add');
  }

   // Método para cargar los datos de los incidentes
   loadIncident(searchTerm?: string): void {
    this.content_loaded = false;
    this.dataService.listIncident(searchTerm).subscribe(
      (data: any[]) => {
        this.incidents = data;
        this.allIncidents = data;
        this.filteredIncidents = data;
        this.content_loaded = true;
        console.log('Incidentes cargados:', this.incidents);
      },
      (error) => {
        console.error('Error al cargar los incidentes:', error);
        this.content_loaded = true;
      }
    );
  }

  // Método para manejar la búsqueda
  onSearchChange(event: any): void {
    const searchTerm = event.detail.value;
    this.searchTerm = searchTerm;
    
    console.log('Término de búsqueda:', searchTerm);
    
    // Si hay término de búsqueda, hacer petición al servidor
    if (searchTerm && searchTerm.trim() !== '') {
      this.loadIncident(searchTerm.trim());
    } else {
      // Si no hay búsqueda, mostrar todos los incidentes
      this.loadIncident();
    }
  }

  // Método para limpiar la búsqueda
  onSearchClear(): void {
    this.searchTerm = '';
    this.loadIncident();
  }
  
  /**
   * Abrir modal de selección de farm profesional
   */
  async openFarmSelector(): Promise<void> {
    const success = await this.farmSelectorService.selectFarm();
    
    if (success) {
      console.log('Selección actualizada - recargando incidentes');
      this.loadIncident(this.searchTerm);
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
      this.currentSelectionSummary = `${info.farm.name}`;
    } else if (info.farmType) {
      this.currentSelectionSummary = info.farmType.description;
    } else {
      this.currentSelectionSummary = '';
    }
  }
  
  /**
   * Suscribirse a cambios en las selecciones de farm
   */
  private subscribeToFarmChanges(): void {
    // Suscribirse a cambios en farm_type seleccionado
    if (this.farmService) {
      this.subscriptions.add(
        this.farmService.selectedFarmType$.subscribe(() => {
          this.updateSelectionInfo();
        })
      );
      
      // Suscribirse a cambios en farm seleccionado
      this.subscriptions.add(
        this.farmService.selectedFarm$.subscribe(() => {
          this.updateSelectionInfo();
        })
      );
    }
  }
}
