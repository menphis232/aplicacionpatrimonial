import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { ActionSheetController, AlertController, NavController, ModalController, Platform } from '@ionic/angular';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Capacitor } from '@capacitor/core';
import { DataService } from 'src/app/services/data/data.service';
import { PendingToursService, PendingTour } from 'src/app/services/pending-tours/pending-tours.service';
import { GuardSelectModalComponent } from './guard-select-modal.component';
import { Subscription } from 'rxjs';
import { FarmSelectorService } from 'src/app/services/farm-selector/farm-selector.service';
import { FarmService } from 'src/app/services/farm/farm.service';
import { PwaInstallService } from 'src/app/services/pwa-install/pwa-install.service';
import { WebQrScannerService } from 'src/app/services/web-qr-scanner/web-qr-scanner.service';

@Component({
  selector: 'app-security-check',
  templateUrl: './security-check.page.html',
  styleUrls: ['./security-check.page.scss'],
})
export class SecurityCheckPage implements OnInit, OnDestroy {
  safetyTours
  content_loaded=false
  securityGuards = []
  selectedGuard = null
  loadingGuards = false
  isScanning = false
  private cancelScanRequested = false;
  private backButtonSubscription: Subscription
  
  // Propiedades para tabs y tours pendientes
  selectedTab: string = 'completed'
  pendingTours: PendingTour[] = []
  pendingToursCount: number = 0
  private pendingToursSubscription: Subscription

  // Paginación infinita para recorridos "Completados"
  private completedPage: number = 1;
  private completedPerPage: number = 20;
  completedLastPage: number | null = null;
  completedLoadingMore: boolean = false;
  completedInfiniteDisabled: boolean = false;
  
  // Farm selector properties
  hasActiveSelection = false;
  currentSelectionSummary = '';
  private farmSubscriptions = new Subscription();
  private readonly isWebPlatform = Capacitor.getPlatform() === 'web';
  
  constructor(
    private actionSheetController: ActionSheetController,
    private navCtrl: NavController,
    private toastService: ToastService,
    private alertCtrl: AlertController,
    private renderer :Renderer2,
    private dataService: DataService,
    private pendingToursService: PendingToursService,
    private modalController: ModalController,
    private platform: Platform,
    private farmSelectorService: FarmSelectorService,
    private farmService: FarmService,
    private pwaInstallService: PwaInstallService,
    private webQrScanner: WebQrScannerService
  ) { }

  ngOnInit() {
    this.updateSelectionInfo();
    this.loadData()
    this.loadPendingTours()
  }
  ionViewDidEnter() {
    // Este código se ejecutará cada vez que se muestre la vista
    this.loadData();
    this.loadPendingTours();
  }

  ionViewWillLeave() {
    // Limpiar el estado del escáner cuando se sale de la vista
    this.stopScanningAndCleanup();
  }

  ngOnDestroy() {
    // Limpiar suscripciones y estado del escáner
    this.stopScanningAndCleanup();
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
    }
    if (this.pendingToursSubscription) {
      this.pendingToursSubscription.unsubscribe();
    }
    this.farmSubscriptions.unsubscribe();
  }
  async selectAction() {
    this.presentAlert();
  }

  async presentAlert() {
    const alert = await this.alertCtrl.create({
      header: 'Escanea el QR del Centro de Trabajo',
      message: 'Por favor, escanea el código QR del centro de trabajo para continuar.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('El usuario canceló la acción.');
          }
        },
        {
          text: 'Continuar',
          cssClass: 'primary',
          handler: () => {
            this.getQrData();
          }
        }
      ]
    });
    await alert.present();
  }


  async getQrData() {
    console.log('entramos')
    
    // Prevenir múltiples escaneos simultáneos
    if (this.isScanning) {
      console.log('Ya se está escaneando, ignorando nueva solicitud');
      return;
    }

    try {
      this.isScanning = true;
      this.cancelScanRequested = false;
      
      // Configurar el manejo del botón de retroceso del hardware
      this.setupBackButtonHandler();

      // Usar WebQrScannerService en TODAS las plataformas (web y nativo)
      // html5-qrcode maneja los permisos de cámara internamente
      const text = await this.webQrScanner.scan();

      if (!text) {
        this.toastService.presentToast('Información', 'No se encontró contenido', 'top', 'medium', 1500);
        return;
      }

      console.log('=== QR DEL CENTRO DE TRABAJO ESCANEADO ===', text);
      let centroTrabajoData;
      try {
        centroTrabajoData = JSON.parse(text);
      } catch (parseError) {
        console.error('Error al parsear el QR del centro de trabajo:', parseError);
        this.toastService.presentToast('Error', 'QR del centro de trabajo inválido - formato incorrecto', 'top', 'danger', 3000);
        return;
      }

      if (!this.isValidCentroTrabajoQR(centroTrabajoData)) {
        this.showCentroTrabajoValidationError(centroTrabajoData);
        return;
      }

      console.log('✅ QR del centro de trabajo validado correctamente');
      await this.ScannGuard(centroTrabajoData);
    } catch (error) {
      const message = (error as any)?.message ?? '';
      // Si el usuario cancela (Volver/cancel), no mostramos toast de error.
      if (
        this.cancelScanRequested ||
        message.toLowerCase().includes('cancel') ||
        (error as any)?.code === 'cancel'
      ) {
        return;
      }

      this.toastService.presentToast('Error', message || 'Error al escanear', 'top', 'danger', 3000);
    } finally {
      this.isScanning = false;
      this.removeBackButtonHandler();
      this.cancelScanRequested = false;
    }
  }

  private async mostrarOpcionesCentroTrabajo(centroTrabajoData: any): Promise<void> {
    // Estilo inspirado en el Tab2 del proyecto `mobile-app`:
    // action sheet con header + subHeader y botón principal de continuar.
    const farmId = centroTrabajoData?.farm_id ?? '';
    const isControlled = !!centroTrabajoData?.is_controlled;
    const tipo = centroTrabajoData?.type ?? 'centro de trabajo';

    const sheet = await this.actionSheetController.create({
      header: centroTrabajoData?.name ?? `${tipo}: ${centroTrabajoData?.id ?? ''}`,
      subHeader: `Granja: ${farmId} • ${isControlled ? 'Controlada' : 'No controlada'}`,
      buttons: [
        {
          text: 'Continuar',
          icon: 'play-outline',
          role: 'continue',
        },
        {
          text: 'Cancelar',
          role: 'cancel',
        },
      ],
    });

    await sheet.present();
    const result = await sheet.onDidDismiss();

    if (result?.role === 'continue') {
      await this.ScannGuard(centroTrabajoData);
    }
  }

  async getQrDataGuardia(data) {
    // Prevenir múltiples escaneos simultáneos
    if (this.isScanning) {
      console.log('Ya se está escaneando, ignorando nueva solicitud');
      return;
    }

    try {
      this.isScanning = true;
      
      // Configurar el manejo del botón de retroceso del hardware
      this.setupBackButtonHandler();

      // Usar WebQrScannerService en TODAS las plataformas
      const text = await this.webQrScanner.scan();

      if (!text) {
        this.toastService.presentToast('Información', 'No se encontró contenido', 'top', 'medium', 1500);
        return;
      }

      console.log('=== QR DEL GUARDIA DE SEGURIDAD ESCANEADO ===', text);
      let guardiaData;
      try {
        guardiaData = JSON.parse(text);
        console.log('QR del guardia parseado:', guardiaData);
      } catch (parseError) {
        console.error('Error al parsear el QR del guardia:', parseError);
        this.toastService.presentToast('Error', 'QR del guardia inválido - formato incorrecto', 'top', 'danger', 3000);
        return;
      }

      if (!this.isValidGuardiaQR(guardiaData)) {
        this.showGuardiaValidationError(guardiaData);
        return;
      }

      console.log('✅ QR del guardia validado correctamente');
      const dataTotal = { dataInicial: data, dataGuardia: guardiaData };
      const serializedData = JSON.stringify(dataTotal);
      this.navCtrl.navigateForward(`/security-check-add?data=${encodeURIComponent(serializedData)}`);
    } catch (error) {
      console.error('=== ERROR AL ESCANEAR QR DEL GUARDIA ===', error);
      // No mostrar error si el usuario canceló
      if (!(error as any)?.message?.toLowerCase().includes('cancel')) {
        this.toastService.presentToast('Error', 'Error al escanear QR', 'top', 'danger', 3000);
      }
    } finally {
      this.isScanning = false;
      this.removeBackButtonHandler();
    }
  }

  async ScannGuard(data) {
    // Obtener farm_id del QR escaneado
    const farmId = data.farm_id;
    console.log('=== ABRIENDO SELECCIÓN DE GUARDIAS PARA FARM_ID ===', farmId);

    // Abrimos el modal directamente. El modal se encargará de cargar los datos
    // con buscador y scroll infinito.
    const modal = await this.modalController.create({
      component: GuardSelectModalComponent,
      componentProps: {
        farmId: farmId,
      },
      cssClass: 'guard-select-action-sheet',
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      handle: false,
      backdropDismiss: true,
    });

    await modal.present();

    const { data: modalData } = await modal.onDidDismiss();
    
    if (modalData && modalData.selectedGuard) {
      this.selectedGuard = modalData.selectedGuard;
      this.continueWithSelectedGuard(data);
    } else {
      console.log('Selección cancelada');
    }
  }

  continueWithSelectedGuard(centroTrabajoData) {
    console.log('=== GUARDIA SELECCIONADO ===');
    console.log('Guardia seleccionado:', this.selectedGuard);
    console.log('Datos del centro de trabajo:', centroTrabajoData);
    
    // Combinar los datos del centro de trabajo con el guardia seleccionado
    let dataTotal = {
      dataInicial: centroTrabajoData,
      dataGuardia: this.selectedGuard
    };
    
    console.log('=== DATOS TOTALES A ENVIAR ===');
    console.log('Datos iniciales (centro de trabajo):', centroTrabajoData);
    console.log('Datos del guardia:', this.selectedGuard);
    console.log('Datos totales combinados:', dataTotal);
    
    const serializedData = JSON.stringify(dataTotal);
    console.log('Datos serializados:', serializedData);
    console.log('Datos codificados en URL:', encodeURIComponent(serializedData));
    
    // Navegar a la página de agregar recorrido de seguridad
    this.navCtrl.navigateForward(`/security-check-add?data=${encodeURIComponent(serializedData)}`);
  }

  loadData() {
    // Reset paginación al recargar (por ejemplo cambio de granja)
    this.completedPage = 1;
    this.completedLastPage = null;
    this.completedLoadingMore = false;
    this.completedInfiniteDisabled = false;
    this.safetyTours = [];

    this.loadCompletedToursPage(this.completedPage, true);
  }

  private loadCompletedToursPage(page: number, reset: boolean): void {
    const farmId = this.farmService.getSelectedFarm()?.id;
    const farmTypeId = this.farmService.getSelectedFarmType()?.id;
    this.dataService.listSafetyTour(page, this.completedPerPage, farmId, farmTypeId).subscribe(
      (data: any) => {
        const items = data?.data ?? data?.items ?? (Array.isArray(data) ? data : []);

        if (reset) {
          this.safetyTours = items;
          this.content_loaded = true;
        } else {
          this.safetyTours = [...(this.safetyTours || []), ...(items || [])];
        }

        const current = data?.current_page ?? page;
        const last = data?.last_page ?? data?.total_pages ?? null;
        this.completedLastPage = last;

        if (typeof last === 'number') {
          this.completedInfiniteDisabled = current >= last || (items?.length ?? 0) === 0;
          this.completedPage = current;
        } else {
          // Si el backend no mandara last_page, deshabilitamos si no llegó nada.
          this.completedInfiniteDisabled = (items?.length ?? 0) === 0;
          this.completedPage = current;
        }
      },
      (error) => {
        console.error('Error al cargar recorridos completados:', error);
        if (!reset) this.completedInfiniteDisabled = true;
        if (reset) this.content_loaded = true;
      }
    );
  }

  async loadMoreCompletedTours(event: any): Promise<void> {
    if (this.completedLoadingMore || this.completedInfiniteDisabled) {
      event?.target?.complete?.();
      return;
    }

    this.completedLoadingMore = true;
    const nextPage = (this.completedPage ?? 1) + 1;

    const farmId = this.farmService.getSelectedFarm()?.id;
    const farmTypeId = this.farmService.getSelectedFarmType()?.id;
    this.dataService.listSafetyTour(nextPage, this.completedPerPage, farmId, farmTypeId).subscribe({
      next: (data: any) => {
        const items = data?.data ?? data?.items ?? (Array.isArray(data) ? data : []);
        this.safetyTours = [...(this.safetyTours || []), ...(items || [])];

        const current = data?.current_page ?? nextPage;
        const last = data?.last_page ?? data?.total_pages ?? null;
        this.completedLastPage = last;
        this.completedPage = current;

        if (typeof last === 'number') {
          this.completedInfiniteDisabled = current >= last || (items?.length ?? 0) === 0;
        } else {
          this.completedInfiniteDisabled = (items?.length ?? 0) === 0;
        }

        this.completedLoadingMore = false;
        event?.target?.complete?.();
      },
      error: (err) => {
        console.error('Error al cargar más recorridos completados:', err);
        this.completedInfiniteDisabled = true;
        this.completedLoadingMore = false;
        event?.target?.complete?.();
      }
    });
  }

  loadSecurityGuards(farmId?: number) {
    this.loadingGuards = true;
    console.log('Cargando guardias para farm_id:', farmId || 'Por defecto');
    
    this.dataService.securityGuards(farmId).subscribe(
      (response: any) => {
        this.securityGuards = response.data || [];
        this.loadingGuards = false;
        console.log('Guardias cargados para farm_id', farmId, ':', this.securityGuards);
        console.log('Total de guardias:', this.securityGuards.length);
      },
      (error) => {
        console.error('Error al cargar los guardias para farm_id', farmId, ':', error);
        this.loadingGuards = false;
        this.toastService.presentToast(
          'Error',
          `No se pudieron cargar los guardias de seguridad${farmId ? ` para la granja ID: ${farmId}` : ''}`,
          'top',
          'danger',
          3000
        );
      }
    );
  }

  // Método para cargar guardias y esperar a que se completen
  loadSecurityGuardsAndWait(farmId?: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.loadingGuards = true;
      console.log('=== CARGANDO GUARDIAS PARA FARM_ID ===', farmId);
      
      this.dataService.securityGuards(farmId).subscribe(
        (response: any) => {
          this.securityGuards = response.data || [];
          this.loadingGuards = false;
          console.log('Guardias cargados correctamente para farm_id', farmId, ':', this.securityGuards);
          console.log('Total de guardias disponibles:', this.securityGuards.length);
          console.log('URL utilizada para la consulta:', response.meta?.from || 'No disponible');
          resolve();
        },
        (error) => {
          console.error('Error al cargar los guardias para farm_id', farmId, ':', error);
          this.loadingGuards = false;
          this.securityGuards = [];
          this.toastService.presentToast(
            'Error',
            `No se pudieron cargar los guardias de seguridad para la granja ID: ${farmId}`,
            'top',
            'danger',
            4000
          );
          reject(error);
        }
      );
    });
  }

  // Método para obtener las opciones del select de guardias
  getGuardSelectOptions() {
    if (this.securityGuards.length > 0) {
      return this.securityGuards.map(guard => ({
        text: `${guard.first_name} ${guard.last_name} - ${guard.farm.name} (${guard.turn.description})`,
        value: JSON.stringify(guard)
      }));
    } else {
      return [{
        text: 'No hay guardias disponibles',
        value: '',
        disabled: true
      }];
    }
  }
  
  // VALIDACIÓN: Verificar que el QR sea de un guardia de seguridad válido
  private isValidGuardiaQR(guardiaData: any): boolean {
    // Verificar que tenga las propiedades mínimas requeridas
    if (!guardiaData || typeof guardiaData !== 'object') {
      return false;
    }
    
    // Verificar propiedades obligatorias para tu estructura
    const requiredProperties = ['id', 'first_name', 'last_name', 'type', 'farm_id'];
    for (const prop of requiredProperties) {
      if (!guardiaData[prop]) {
        console.error(`Propiedad requerida faltante: ${prop}`);
        return false;
      }
    }
    
    // Verificar que el tipo sea 'farm' (que indica que es un guardia de granja)
    if (guardiaData.type !== 'farm') {
      console.error(`Tipo inválido: ${guardiaData.type}. Debe ser 'farm' para guardias`);
      return false;
    }
    
    // Verificar que tenga un ID válido (número o string no vacío)
    if (!guardiaData.id || (typeof guardiaData.id === 'string' && guardiaData.id.trim() === '')) {
      console.error('ID del guardia inválido');
      return false;
    }
    
    // Verificar que tenga nombres válidos
    if (!guardiaData.first_name || (typeof guardiaData.first_name === 'string' && guardiaData.first_name.trim() === '')) {
      console.error('Nombre del guardia inválido');
      return false;
    }
    
    if (!guardiaData.last_name || (typeof guardiaData.last_name === 'string' && guardiaData.last_name.trim() === '')) {
      console.error('Apellido del guardia inválido');
      return false;
    }
    
    // Verificar que tenga farm_id válido
    if (!guardiaData.farm_id || (typeof guardiaData.farm_id === 'string' && guardiaData.farm_id.trim() === '')) {
      console.error('ID de la granja inválido');
      return false;
    }
    
    return true;
  }
  
  // Mostrar alerta de error cuando el QR del guardia no es válido
  private async showGuardiaValidationError(guardiaData: any) {
    const alert = await this.alertCtrl.create({
      header: '❌ QR Inválido',
      message: `El código QR escaneado no corresponde a un guardia de seguridad válido.
      
Información recibida:
• ID: ${guardiaData?.id || 'No disponible'}
• Nombre: ${guardiaData?.first_name || 'No disponible'} ${guardiaData?.last_name || ''}
• Tipo: ${guardiaData?.type || 'No disponible'}
• Código: ${guardiaData?.code || 'No disponible'}
• Granja: ${guardiaData?.farm_name || 'No disponible'}

Por favor, escanee el QR correcto del guardia de seguridad.`,
      buttons: [
        {
          text: 'Intentar Nuevamente',
          handler: () => {
            // Volver a escanear
            this.getQrDataGuardia(guardiaData);
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary'
        }
      ],
      cssClass: 'error-alert'
    });
    
    await alert.present();
  }
  
  // VALIDACIÓN: Verificar que el QR sea de un centro de trabajo válido (misma validación que área)
  private isValidCentroTrabajoQR(centroTrabajoData: any): boolean {
    // Verificar que tenga las propiedades mínimas requeridas
    if (!centroTrabajoData || typeof centroTrabajoData !== 'object') {
      return false;
    }
    
    // Verificar propiedades obligatorias para tu estructura
    const requiredProperties = ['id', 'name', 'farm_id'];
    for (const prop of requiredProperties) {
      if (!centroTrabajoData[prop]) {
        console.error(`Propiedad requerida faltante: ${prop}`);
        return false;
      }
    }
    
    // Verificar que tenga un ID válido (número o string no vacío)
    if (!centroTrabajoData.id || (typeof centroTrabajoData.id === 'string' && centroTrabajoData.id.trim() === '')) {
      console.error('ID del centro de trabajo inválido');
      return false;
    }
    
    // Verificar que tenga un nombre válido
    if (!centroTrabajoData.name || (typeof centroTrabajoData.name === 'string' && centroTrabajoData.name.trim() === '')) {
      console.error('Nombre del centro de trabajo inválido');
      return false;
    }
    
    // Verificar que tenga farm_id válido
    if (!centroTrabajoData.farm_id || (typeof centroTrabajoData.farm_id === 'string' && centroTrabajoData.farm_id.trim() === '')) {
      console.error('ID de la granja inválido');
      return false;
    }
    
    // Verificar que el ID sea numérico o string numérico
    const id = centroTrabajoData.id;
    if (typeof id === 'string' && isNaN(Number(id))) {
      console.error('ID del centro de trabajo debe ser numérico');
      return false;
    }
    
    // Verificar que NO sea un ID de guardia (por si acaso)
    if (centroTrabajoData.type === 'farm') {
      console.error('Este QR corresponde a un guardia (type: farm), no a un centro de trabajo');
      return false;
    }
    
    return true;
  }
  
  private cleanupScannerState() {
    try {
      this.webQrScanner.stop();
      this.renderer.removeClass(document.body, 'scanner-active');
      this.renderer.removeClass(document.body, 'scanner-active-native');
      document.documentElement.classList.remove('scanner-active-native');
      const ionContent = document.querySelector('ion-content');
      if (ionContent) this.renderer.removeClass(ionContent, 'scanner-active');
    } catch (error) {
      console.error('Error al limpiar estado del escáner:', error);
    }
  }
  
  // Mostrar alerta de error cuando el QR del centro de trabajo no es válido
  private async showCentroTrabajoValidationError(centroTrabajoData: any) {
    const alert = await this.alertCtrl.create({
      header: '❌ QR de Centro de Trabajo Inválido',
      message: `El código QR escaneado no corresponde a un centro de trabajo válido.
      
Información recibida:
• ID: ${centroTrabajoData?.id || 'No disponible'}
• Nombre: ${centroTrabajoData?.name || 'No disponible'}
• Descripción: ${centroTrabajoData?.description || 'No disponible'}
• Granja ID: ${centroTrabajoData?.farm_id || 'No disponible'}
• Tipo: ${centroTrabajoData?.type || 'No disponible'}
• Controlada: ${centroTrabajoData?.is_controlled ? 'Sí' : 'No'}

Por favor, escanee el QR correcto del centro de trabajo.`,
      buttons: [
        {
          text: 'Intentar Nuevamente',
          handler: () => {
            // Volver a escanear después de un pequeño delay para asegurar que la UI esté lista
            setTimeout(() => {
              this.getQrData();
            }, 300);
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            // Asegurar que la UI esté limpia al cancelar
            this.cleanupScannerState();
          }
        }
      ],
      cssClass: 'error-alert'
    });
    
    await alert.present();
  }

  // Método para configurar el manejo del botón de retroceso del hardware
  private setupBackButtonHandler() {
    // Remover cualquier suscripción anterior para evitar duplicados
    this.removeBackButtonHandler();
    
    // Solo configurar en plataformas móviles
    if (this.platform.is('android') || this.platform.is('ios')) {
      this.backButtonSubscription = this.platform.backButton.subscribeWithPriority(10000, () => {
        console.log('Botón de retroceso presionado durante el escaneo');
        this.handleBackButtonDuringScanning();
      });
      console.log('Manejador del botón de retroceso configurado');
    }
  }

  // Método para remover el manejador del botón de retroceso
  private removeBackButtonHandler() {
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
      this.backButtonSubscription = null;
      console.log('Manejador del botón de retroceso removido');
    }
  }

  // Método para manejar el botón de retroceso durante el escaneo
  private handleBackButtonDuringScanning() {
    if (this.isScanning) {
      this.cancelScanRequested = true;
      console.log('Cancelando escaneo debido al botón de retroceso');
      this.stopScanningAndCleanup();
      this.toastService.presentToast('Información', 'Escaneo cancelado', 'top', 'medium', 2000);
    }
  }

  // Método para detener el escaneo y limpiar completamente
  private stopScanningAndCleanup() {
    if (this.isScanning) {
      this.isScanning = false;
      console.log('Deteniendo escaneo y limpiando estado');
      
      try {
        this.webQrScanner.stop();
        this.cleanupScannerState();
        this.removeBackButtonHandler();
      } catch (error) {
        console.error('Error durante stopScanningAndCleanup:', error);
      }
    }
  }

  onBackPressed(event: Event) {
    // Si el usuario está escaneando y toca "Volver" en pantalla,
    // primero cancelamos la cámara/scan para no dejar el plugin activo.
    if (this.isScanning) {
      event.preventDefault();
      event.stopPropagation();
      this.cancelScanRequested = true;
      this.stopScanningAndCleanup();
      this.navCtrl.navigateRoot('/home');
    }
  }

  /**
   * Cargar tours pendientes
   */
  loadPendingTours() {
    this.pendingToursSubscription = this.pendingToursService.getPendingTours().subscribe(
      (tours: PendingTour[]) => {
        this.pendingTours = tours;
        this.pendingToursCount = tours.length;
        console.log('Tours pendientes cargados:', tours);
        console.log('Total tours pendientes:', this.pendingToursCount);
      },
      error => {
        console.error('Error al cargar tours pendientes:', error);
        this.pendingTours = [];
        this.pendingToursCount = 0;
      }
    );
  }

  /**
   * Reanudar un tour pendiente
   */
  async resumePendingTour(tour: PendingTour) {
    const alert = await this.alertCtrl.create({
      header: 'Continuar Recorrido',
      message: `¿Desea continuar con el recorrido de ${tour.farm_name}?

Progreso actual: ${tour.areas_scanned} área(s) escaneada(s)`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Continuar',
          handler: () => {
            this.navCtrl.navigateForward(
              `/security-check-add?resumeTourId=${tour.id}`
            );
          }
        }
      ]
    });
    await alert.present();
  }

  /**
   * Eliminar un tour pendiente
   */
  async deletePendingTour(tour: PendingTour) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar Recorrido',
      message: `¿Está seguro de que desea eliminar el recorrido de ${tour.farm_name}?

Esta acción no se puede deshacer.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            const success = this.pendingToursService.deletePendingTour(tour.id);
            if (success) {
              this.toastService.presentToast(
                'Información',
                'Recorrido eliminado correctamente',
                'top',
                'success',
                3000
              );
            } else {
              this.toastService.presentToast(
                'Error',
                'No se pudo eliminar el recorrido',
                'top',
                'danger',
                3000
              );
            }
          }
        }
      ]
    });
    await alert.present();
  }
  
  /**
   * Abrir modal de selección de farm profesional
   */
  async openFarmSelector(): Promise<void> {
    const success = await this.farmSelectorService.selectFarm();
    
    if (success) {
      console.log('Selección actualizada - recargando recorridos');
      this.updateSelectionInfo();
      this.loadData();
      this.loadPendingTours();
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
  
  // Ya no usamos setInterval: actualizamos el header justo cuando el usuario confirma
  // una nueva selección desde el selector.
}
