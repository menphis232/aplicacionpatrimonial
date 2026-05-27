import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { NavController, AlertController } from '@ionic/angular';
import { ToastService } from 'src/app/services/toast/toast.service';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { format, differenceInMinutes } from 'date-fns';
import { environment } from 'src/environments/environment';
import { DataService } from 'src/app/services/data/data.service';
import { Geolocation } from '@capacitor/geolocation';
import { PendingToursService } from 'src/app/services/pending-tours/pending-tours.service';
import { Capacitor } from '@capacitor/core';
import { PwaInstallService } from 'src/app/services/pwa-install/pwa-install.service';
import { WebQrScannerService } from 'src/app/services/web-qr-scanner/web-qr-scanner.service';

@Component({
  selector: 'app-security-check-add',
  templateUrl: './security-check-add.page.html',
  styleUrls: ['./security-check-add.page.scss'],
})
export class SecurityCheckAddPage implements OnInit, OnDestroy {
  form: FormGroup;
  formFiles: FormGroup;
  formAreaFiles: FormGroup;
  rutaImagen: string;
  _preguntas: number = 0;
  DataAreas: any[] = [];
  area: string;
  preguntasArray: any[] = [''];
  arregloFoto = [];
  dataComplete: boolean = false;
  viewMode: 'scan' | 'summary' = 'scan';
  currentAreaIndex = 0;
  startTime: Date;
  private readonly isWebPlatform = Capacitor.getPlatform() === 'web';

  safetyTourQuestions: any[] = [];
  private areaFilesSub: any;

  private pendingTourId: string | null = null;
  private autoSaveInterval: any;
  private dataInicial: any = null;
  private dataGuardia: any = null;
  isSaving: boolean = false;

  get formReady(): boolean {
    return !!this.form;
  }

  get scannedAreas(): any[] {
    return this.DataAreas.filter(a => a && a.area_id);
  }

  get totalEvidencias(): number {
    return this.scannedAreas.reduce((sum, a) => sum + (a.arregloFoto?.length || 0), 0);
  }

  get totalAnomalias(): number {
    return this.scannedAreas.filter(a => a.has_anomaly).length;
  }

  get duracion(): string {
    if (!this.startTime) return '0m';
    const mins = differenceInMinutes(new Date(), this.startTime);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  constructor(
    public navCtrl: NavController,
    private fb: FormBuilder,
    private toast: ToastService,
    private route: ActivatedRoute,
    private alertCtrl: AlertController,
    private dataService: DataService,
    private renderer: Renderer2,
    private router: Router,
    private pendingToursService: PendingToursService,
    private pwaInstallService: PwaInstallService,
    private webQrScanner: WebQrScannerService
  ) {
    this.rutaImagen = environment.apiurl + 'files/download/';

    this.form = this.fb.group({
      farm_id: ['', Validators.required],
      farm_name: ['', Validators.required],
      catch_at: [format(new Date(), 'yyyy-MM-dd HH:mm')],
      finished_at: [''],
      lat: [''],
      long: [''],
      security_guard_id: [''],
      files: [[]],
      safety_tour_details: this.fb.array([], Validators.required),
    });

    this.formFiles = this.fb.group({ files: [[]] });

    this.formFiles.valueChanges.subscribe((type) => {
      this.arregloFoto.push(type.files);
    });

    this.formAreaFiles = this.fb.group({ files: [[]] });
  }

  ngOnInit() {
    this.startTime = new Date();

    this.dataService.getSafetyTourQuestions().subscribe((questions: any[]) => {
      this.safetyTourQuestions = questions || [];
    });

    this.route.queryParams.subscribe(params => {
      // `if (resumeId)` falla con '' (falsy): el tour no restaura y hace `pop()`.
      const resumeId = (params['resumeTourId'] ?? '').toString().trim();

      if (resumeId.length > 0) {
        this.restorePendingTour(resumeId);
      } else if (params['data']) {
        const dataTotal = JSON.parse(decodeURIComponent(params['data']));
        this.dataInicial = dataTotal.dataInicial;
        this.dataGuardia = dataTotal.dataGuardia;
        this.form.controls.farm_name.setValue(dataTotal.dataInicial.farm.name);
        this.form.controls.farm_id.setValue(dataTotal.dataInicial.farm_id);
        this.form.controls.security_guard_id.setValue(dataTotal.dataGuardia.id);
        this.area = dataTotal.dataInicial.name;
        this.DataAreas = [];
        this.currentAreaIndex = 0;
        this.viewMode = 'scan';
        this.preguntas = 1;
        this.pendingTourId = this.pendingToursService.generateId();
      } else {
        this.navCtrl.pop();
      }
    });

    this.startAutoSave();
  }

  ngOnDestroy() {
    this.stopAutoSave();
    if (this.areaFilesSub) this.areaFilesSub.unsubscribe();
    if (!this.dataComplete) {
      this.autoSaveTour();
    }
  }

  private startAutoSave(): void {
    this.autoSaveInterval = setInterval(() => {
      if (!this.dataComplete) this.autoSaveTour();
    }, 15000);
  }

  private stopAutoSave(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
    }
  }

  private autoSaveTour(): void {
    if (!this.pendingTourId || !this.form) return;
    const scanned = this.scannedAreas;
    const guardName = this.dataGuardia
      ? `${this.dataGuardia.first_name || ''} ${this.dataGuardia.last_name || ''}`.trim()
      : '';

    const tour = {
      id: this.pendingTourId,
      farm_name: this.farmName,
      farm_id: this.form.get('farm_id').value,
      progress_percentage: scanned.length > 0 ? Math.round((scanned.length / Math.max(scanned.length + 1, 1)) * 100) : 0,
      areas_scanned: scanned.length,
      security_guard_id: this.form.get('security_guard_id').value,
      security_guard_name: guardName,
      created_at: this.startTime?.toISOString() || new Date().toISOString(),
      last_updated: new Date().toISOString(),
      form_data: this.form.value,
      DataAreas: this.DataAreas,
      arregloFoto: this.arregloFoto,
      startTime: this.startTime?.toISOString() || new Date().toISOString(),
      currentAreaIndex: this.currentAreaIndex,
      dataInicial: this.dataInicial,
      dataGuardia: this.dataGuardia,
    };

    this.pendingToursService.savePendingTour(tour as any);
  }

  private restorePendingTour(tourId: string): void {
    const tour = this.pendingToursService.getPendingTourById(tourId);
    if (!tour) {
      this.toast.presentToast('Error', 'No se encontró el recorrido pendiente', 'top', 'danger', 3000);
      this.navCtrl.pop();
      return;
    }

    this.pendingTourId = tour.id;
    this.dataInicial = tour.dataInicial;
    this.dataGuardia = tour.dataGuardia;
    this.startTime = new Date(tour.startTime);
    this.DataAreas = tour.DataAreas || [];
    this.arregloFoto = tour.arregloFoto || [];
    this.currentAreaIndex = tour.currentAreaIndex || 0;

    if (tour.form_data) {
      this.form.patchValue({
        farm_id: tour.form_data.farm_id,
        farm_name: tour.form_data.farm_name,
        catch_at: tour.form_data.catch_at,
        lat: tour.form_data.lat,
        long: tour.form_data.long,
        security_guard_id: tour.form_data.security_guard_id,
      });
    }

    this.area = tour.dataInicial?.name || tour.farm_name;
    const detailCount = Math.max(this.DataAreas.length, 1);
    this._preguntas = detailCount;
    this.preguntasArray = Array(detailCount).fill('');
    this.clearFormArray(this.safetyToursDetails);
    for (let i = 0; i < detailCount; i++) {
      this.addSafetyTour();
    }

    this.viewMode = 'scan';
    this.loadAreaFilesForCurrentIndex();
    this.toast.presentToast('Info', 'Recorrido restaurado correctamente', 'top', 'success', 3000);
  }

  get safetyToursDetails(): FormArray {
    return this.form.get('safety_tour_details') as FormArray;
  }

  private ensureSafetyTourIndexExists(index: number): void {
    const arr = this.form.get('safety_tour_details') as FormArray | null;
    if (!arr) return;
    while (arr.length <= index) {
      this.addSafetyTour();
    }
  }

  get farmName(): string {
    return this.form.get('farm_name').value || '';
  }

  get currentAreaName(): string {
    return this.DataAreas?.[this.currentAreaIndex]?.nameArea || '';
  }

  get preguntas() { return this._preguntas; }

  set preguntas(value: number) {
    this._preguntas = value;
    this.clearFormArray(this.form.get('safety_tour_details') as FormArray);
    this.preguntasArray = Array(value).fill('');
    for (let i = 0; i < value; i++) {
      this.addSafetyTour();
    }
  }

  addMoreASk() {
    this._preguntas += 1;
    this.addSafetyTour();
  }

  ionViewDidEnter() {
    // No reiniciar si venimos de una restauración
  }

  nextSlide(): void {
    if (this.viewMode !== 'scan') return;
    if (!this.isAreaScanned(this.currentAreaIndex)) return;

    const nextIndex = this.currentAreaIndex + 1;
    this.ensureSafetyTourIndexExists(nextIndex);
    this.currentAreaIndex = nextIndex;
    this.loadAreaFilesForCurrentIndex();
  }

  prevSlide(): void {
    if (this.viewMode !== 'scan') return;
    const prevIndex = this.currentAreaIndex - 1;
    if (prevIndex >= 0) {
      this.currentAreaIndex = prevIndex;
      this.loadAreaFilesForCurrentIndex();
    }
  }

  addAreaFromSummary(): void {
    const nextIndex = this.scannedAreas.length;
    this.ensureSafetyTourIndexExists(nextIndex);
    this.currentAreaIndex = nextIndex;
    this.viewMode = 'scan';
    this.formAreaFiles.setValue({ files: [] }, { emitEvent: false });
    this.setupAreaFilesListener();
  }

  ionViewCanLeave() {
    return new Promise<void>((resolve, reject) => {
      if (this.dataComplete) {
        resolve();
      } else {
        this.autoSaveTour();
        this.alertCtrl
          .create({
            header: 'Recorrido en progreso',
            message: 'El recorrido se guardó como pendiente. Podrás restaurarlo desde la pestaña "Pendientes".',
            buttons: [
              { text: 'Continuar recorrido', handler: reject },
              { text: 'Salir', handler: resolve },
            ],
          })
          .then(alert => alert.present());
      }
    });
  }

  clearFormArray = (formArray: FormArray) => {
    while (formArray.length !== 0) {
      formArray.removeAt(0);
    }
  };

  addSafetyTour(): void {
    this.safetyToursDetails.push(
      this.fb.group({
        area_id: ['', Validators.required],
        catch_at: ['', Validators.required],
        observations: [''],
        files: [''],
        nameArea: [''],
        lat: [''],
        long: [''],
        arregloFoto: ['']
      })
    );
  }

  isAreaScanned(index: number): boolean {
    return !!(this.DataAreas[index] && this.DataAreas[index].area_id);
  }

  private setupAreaFilesListener(): void {
    if (this.areaFilesSub) this.areaFilesSub.unsubscribe();
    this.areaFilesSub = this.formAreaFiles.valueChanges.subscribe((val) => {
      const area = this.DataAreas[this.currentAreaIndex];
      if (!area) return;
      const uploaded = val.files || [];
      area.arregloFoto = Array.isArray(uploaded) ? uploaded : [uploaded];
      area.files = area.arregloFoto.map((f: any) => f.id).filter(Boolean);
    });
  }

  private loadAreaFilesForCurrentIndex(): void {
    const area = this.DataAreas[this.currentAreaIndex];
    const currentFiles = area?.arregloFoto || [];
    this.formAreaFiles.setValue({ files: currentFiles }, { emitEvent: false });
    this.setupAreaFilesListener();
  }

  toggleAnomaly(index: number): void {
    const area = this.DataAreas[index];
    if (!area) return;
    area.has_anomaly = !area.has_anomaly;
    if (!area.has_anomaly) area.anomaly_description = '';
  }

  setQuessAnswer(areaIndex: number, questionId: number, answer: boolean | null): void {
    const area = this.DataAreas[areaIndex];
    if (!area || !area.quesses) return;
    const q = area.quesses.find((x: any) => x.question_id === questionId);
    if (q) q.answer = answer;
  }

  getQuessAnswer(areaIndex: number, questionId: number): boolean | null {
    const area = this.DataAreas[areaIndex];
    if (!area || !area.quesses) return null;
    const q = area.quesses.find((x: any) => x.question_id === questionId);
    return q ? q.answer : null;
  }

  saveAndClose() {
    const validAreas = this.DataAreas.filter(a => a && a.area_id);
    if (validAreas.length === 0) {
      this.toast.presentToast('Atención', 'Debe escanear al menos un área', 'top', 'warning', 4000);
      return;
    }

    while (this.safetyToursDetails.length > validAreas.length) {
      this.safetyToursDetails.removeAt(this.safetyToursDetails.length - 1);
    }

    const guardPhotos = this.arregloFoto?.[0] || [];
    const photoId = Array.isArray(guardPhotos) && guardPhotos.length > 0 ? guardPhotos[0].id : null;

    this.form.controls['finished_at'].setValue(format(new Date(), 'yyyy-MM-dd HH:mm'));

    const cleanAreas = validAreas.map(a => {
      const fileIds = (a.arregloFoto || []).map((f: any) => f.id).filter(Boolean);
      return {
        area_id: a.area_id,
        catch_at: a.catch_at,
        observations: a.observations || '',
        files: fileIds,
        nameArea: a.nameArea,
        lat: a.lat,
        long: a.long,
        arregloFoto: a.arregloFoto || [],
        has_anomaly: a.has_anomaly || false,
        anomaly_description: a.anomaly_description || '',
        quesses: a.quesses || [],
        area_description: a.area_description || '',
        area_meters: a.area_meters || '0.00',
        persons: a.persons || 0,
        activities: a.activities || '',
        dangerous_sustances: a.dangerous_sustances || 0,
        work_schedule_description: a.work_schedule_description || '',
        shared_areas: a.shared_areas || [],
      };
    });

    const payload = { ...this.form.value };
    payload.safety_tour_details = cleanAreas;
    if (photoId) payload.photo_id = photoId;

    this.isSaving = true;
    this.dataService.addSecurityCheck(payload).subscribe({
      next: (_response: any) => {
        this.isSaving = false;
        this.dataComplete = true;
        this.stopAutoSave();
        if (this.pendingTourId) {
          this.pendingToursService.deletePendingTour(this.pendingTourId);
        }
        this.toast.presentToast('Éxito', 'Guardado correctamente', 'top', 'success', 4000);
        this.router.navigate(['/security-check']);
      },
      error: (_err: any) => {
        this.isSaving = false;
        this.toast.presentToast(
          'Error',
          'No se pudo guardar el recorrido. Por favor intente de nuevo.',
          'top',
          'danger',
          5000
        );
      }
    });
  }

  async scanQrCostCenter(index: number) {
    try {
      // Usar WebQrScannerService en TODAS las plataformas (web y nativo)
      // html5-qrcode maneja los permisos de cámara internamente
      const text = await this.webQrScanner.scan();

      if (!text) return;
      const response = JSON.parse(text);
      this.ensureSafetyTourIndexExists(index);

      const found = this.scannedAreas.find((el: any) => el.area_id === response.id);
      if (found) { this.toast.presentToast('Atención', 'Área ya escaneada', 'top', 'medium', 4000); return; }

      this.dataService.getAreaById(response.id).subscribe(
        async (areaData: any) => {
          let lat = 0; let lng = 0;
          try {
            const pos = await Geolocation.getCurrentPosition();
            lat = pos.coords.latitude; lng = pos.coords.longitude;
          } catch (e) { console.warn('Geolocation no disponible', e); }
          this.form.controls['lat'].setValue(lat);
          this.form.controls['long'].setValue(lng);

          const isControlled = areaData?.is_controlled === 1;
          const quesses = isControlled ? this.safetyTourQuestions.map(q => ({ question_id: q.id, answer: null })) : [];

          const fg: any = {
            area_id: response.id,
            catch_at: format(new Date(), 'yyyy-MM-dd HH:mm'),
            observations: '',
            files: [],
            nameArea: areaData?.name || response?.name || '',
            lat, long: lng,
            arregloFoto: [],
            has_anomaly: false,
            anomaly_description: '',
            quesses,
            is_controlled: isControlled,
            area_description: areaData?.description || '',
            area_meters: areaData?.area_meters || '0.00',
            persons: areaData?.persons || 0,
            activities: areaData?.activities || '',
            dangerous_sustances: areaData?.dangerous_sustances || 0,
            work_schedule_description: areaData?.work_schedule_description || '',
            shared_areas: [],
          };

          this.DataAreas[index] = fg;
          this.addMoreASk();
          this.currentAreaIndex = index;
          this.viewMode = 'scan';
          this.formAreaFiles.setValue({ files: [] }, { emitEvent: false });
          this.setupAreaFilesListener();
          this.autoSaveTour();
          this.toast.presentToast('Exito', 'Área escaneada correctamente', 'top', 'success', 4000);
        },
        (err: any) => {
          console.error('Error fetching area by id:', err);
          this.toast.presentToast('Error', 'No se pudo obtener información del área', 'top', 'danger', 3000);
        }
      );
    } catch (error) {
      // No mostrar error si el usuario canceló
      if (!(error as any)?.message?.toLowerCase().includes('cancel')) {
        this.toast.presentToast('Error', (error as any)?.message || 'Error al escanear', 'top', 'danger', 4000);
      }
    }
  }

  finishScan() {
    this.viewMode = 'summary';
    this.autoSaveTour();
  }

  goToHome() {
    this.navCtrl.navigateRoot('/home');
  }
}
