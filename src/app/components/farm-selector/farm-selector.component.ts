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

  compareFarmTypes = (o1: FarmType, o2: FarmType): boolean =>
    o1 && o2 ? o1.id === o2.id : o1 === o2;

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
          this.loading = false;
          this.selectedFarmType = this.farmService.getSelectedFarmType();
          this.selectedFarm = this.farmService.getSelectedFarm();
          this.updateFilteredFarms();
        }
      });
    } else {
      this.selectedFarmType = this.farmService.getSelectedFarmType();
      this.selectedFarm = this.farmService.getSelectedFarm();
      this.updateFilteredFarms();
    }
  }

  onFarmTypeChange(event: any): void {
    const value = event.detail.value as FarmType | null;
    this.selectedFarmType = value || null;
    this.selectedFarm = null;
    this.updateFilteredFarms();
  }

  onFarmChange(event: any): void {
    const value = event.detail.value as Farm | null;
    this.selectedFarm = value || null;
  }

  private updateFilteredFarms(): void {
    if (this.selectedFarmType) {
      this.filteredFarms = this.farmService.getFarmsByType(this.selectedFarmType.id);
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
