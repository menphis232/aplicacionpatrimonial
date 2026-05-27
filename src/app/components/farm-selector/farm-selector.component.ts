import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FarmService, FarmType, Farm } from '../../services/farm/farm.service';

@Component({
  selector: 'app-farm-selector',
  templateUrl: './farm-selector.component.html',
  styleUrls: ['./farm-selector.component.scss']
})
export class FarmSelectorComponent implements OnInit {
  farmTypes: FarmType[] = [];
  farms: Farm[] = [];
  filteredFarms: Farm[] = [];
  selectedFarmType: FarmType | null = null;
  selectedFarm: Farm | null = null;
  loading = false;

  compareFarmTypes = (o1: FarmType | number | string | null, o2: FarmType | number | string | null): boolean => {
    const a = this.farmService.coerceFarmTypeId(o1 as any);
    const b = this.farmService.coerceFarmTypeId(o2 as any);
    return a != null && b != null && a === b;
  };

  compareFarms = (o1: Farm, o2: Farm): boolean =>
    o1 && o2 ? o1.id === o2.id : o1 === o2;

  constructor(
    private modalController: ModalController,
    private farmService: FarmService
  ) {}

  ngOnInit(): void {
    this.refreshData();
  }

  private refreshData(): void {
    this.farmTypes = this.farmService.getFarmTypes();
    this.farms = this.farmService.getFarms();
    if (this.farmTypes.length === 0 || this.farms.length === 0) {
      this.loading = true;
      this.farmService.loadAndSaveFarmsDataFromApi().subscribe({
        next: (res) => {
          this.farmTypes = res.farmTypes;
          this.farms = res.farms;
          this.loading = false;
          this.selectedFarmType = this.farmService.getSelectedFarmType();
          this.selectedFarm = this.farmService.getSelectedFarm();
          this.updateFilteredFarms();
        },
        error: () => {
          const fallback = this.farmService.loadFromUserStorage();
          this.farmTypes = fallback.farmTypes;
          this.farms = fallback.farms;
          this.loading = false;
          this.selectedFarmType = this.farmService.getSelectedFarmType();
          this.selectedFarm = this.farmService.getSelectedFarm();
          this.updateFilteredFarms();
        }
      });
    } else {
      // Garantiza paridad con web: selector limitado a plantas/CeDis asignados al usuario.
      const scoped = this.farmService.loadFromUserStorage();
      if (scoped.farmTypes.length > 0 && scoped.farms.length > 0) {
        this.farmTypes = scoped.farmTypes;
        this.farms = scoped.farms;
      }
      this.selectedFarmType = this.farmService.getSelectedFarmType();
      this.selectedFarm = this.farmService.getSelectedFarm();
      this.updateFilteredFarms();
    }
  }

  onFarmTypeChange(event: any): void {
    const raw = event.detail.value as FarmType | number | string | null;
    const id = this.farmService.coerceFarmTypeId(raw as any);
    this.selectedFarmType =
      id != null
        ? this.farmTypes.find((t) => Number(t.id) === id) ?? { id, description: String(id) }
        : null;
    this.selectedFarm = null;
    this.updateFilteredFarms();
  }

  onFarmChange(event: any): void {
    const value = event.detail.value as Farm | null;
    this.selectedFarm = value || null;
  }

  private updateFilteredFarms(): void {
    const typeId = this.farmService.coerceFarmTypeId(this.selectedFarmType as any);
    if (typeId != null) {
      this.filteredFarms = this.farmService.getFarmsByType(typeId);
    } else {
      this.filteredFarms = [];
    }
  }

  cancel(): void {
    this.modalController.dismiss({ confirmed: false });
  }

  confirm(): void {
    if (this.selectedFarmType) {
      this.farmService.setSelectedFarmType(this.selectedFarmType);
      this.farmService.setSelectedFarm(this.selectedFarm);
    }
    this.modalController.dismiss({ confirmed: true });
  }
}
