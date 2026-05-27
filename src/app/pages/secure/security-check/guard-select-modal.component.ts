import { Component, Input, ViewEncapsulation, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { IonContent, ModalController } from '@ionic/angular';
import { ToastService } from 'src/app/services/toast/toast.service';
import { DataService } from 'src/app/services/data/data.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-guard-select-modal',
  templateUrl: './guard-select-modal.component.html',
  styleUrls: ['./guard-select-modal.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class GuardSelectModalComponent implements OnInit, OnDestroy {
  @Input() farmId: number | string = 2; // Default a 2 como en el servicio si no viene nada

  guards: any[] = [];
  selectedGuardId: number | string | null = null;
  
  // Paginación y búsqueda
  currentPage = 1;
  perPage = 20;
  lastPage: number | null = null;
  searchTerm = '';
  loading = false;
  infiniteDisabled = false;

  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  @ViewChild(IonContent) private ionContent?: IonContent;

  readonly placeholderText = 'Escribe para buscar...';

  constructor(
    private modalController: ModalController,
    private toastService: ToastService,
    private dataService: DataService
  ) {}

  ngOnInit() {
    this.setupSearch();
    this.loadGuards(true);
  }

  ngOnDestroy() {
    this.searchSubscription?.unsubscribe();
  }

  setupSearch() {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm = term;
      this.loadGuards(true);
    });
  }

  onSearch(event: any) {
    const value = event.target.value;
    this.searchSubject.next(value);
  }

  loadGuards(reset: boolean = false) {
    if (this.loading) return;
    
    if (reset) {
      this.currentPage = 1;
      this.lastPage = null;
      this.infiniteDisabled = false;
    }

    this.loading = true;
    this.dataService.securityGuards(Number(this.farmId), this.currentPage, this.perPage, this.searchTerm)
      .subscribe({
        next: (res: any) => {
          const items = res.data || [];
          if (reset) {
            this.guards = items;
          } else {
            this.guards = [...this.guards, ...items];
          }

          this.lastPage = res.last_page || null;
          this.infiniteDisabled = this.lastPage ? this.currentPage >= this.lastPage : items.length < this.perPage;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error cargando guardias:', err);
          this.loading = false;
          this.infiniteDisabled = true;
          this.toastService.presentToast('Error', 'No se pudieron cargar los guardias.', 'top', 'danger', 2000);
        }
      });
  }

  loadMore(event: any) {
    if (this.infiniteDisabled || this.loading) {
      event.target.complete();
      return;
    }

    this.currentPage++;
    this.loadGuards(false);
    event.target.complete();
  }

  async ionViewDidEnter() {
    await this.ionContent?.scrollToTop(0);
  }

  trackByGuardId(_i: number, g: any): number | string {
    return g?.id ?? _i;
  }

  guardLabel(g: any): string {
    const name = `${g?.first_name ?? ''} ${g?.last_name ?? ''}`.trim();
    const farmName = g?.farm?.name ?? '';
    const turn = g?.turn?.name ?? g?.turn?.description ?? '';
    let s = name || `Guardia #${g?.id ?? ''}`;
    if (farmName) s += ` - ${farmName}`;
    if (turn) s += ` (${turn})`;
    return s;
  }

  selectGuard(guard: any) {
    this.selectedGuardId = guard.id;
  }

  continue(): void {
    if (this.selectedGuardId === null || this.selectedGuardId === undefined) {
      this.toastService.presentToast('Información', 'Selecciona un guardia para continuar.', 'top', 'medium', 2500);
      return;
    }
    const guard = this.guards.find(g => String(g.id) === String(this.selectedGuardId));
    if (!guard) return;
    this.modalController.dismiss({ selectedGuard: guard });
  }

  back(): void {
    this.cancel();
  }

  cancel(): void {
    this.modalController.dismiss();
  }
}
