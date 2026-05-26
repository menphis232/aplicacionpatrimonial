import { Component, OnInit } from '@angular/core';
import { ActionSheetController } from '@ionic/angular';
import { NavController } from '@ionic/angular';
import { DataService } from 'src/app/services/data/data.service';

@Component({
  selector: 'app-list-protection',
  templateUrl: './list-protection.page.html',
  styleUrls: ['./list-protection.page.scss'],
})
export class ListProtectionPage implements OnInit {
  content_loaded = false;
  dataList: any[] = [];

  constructor(
    private actionSheetController: ActionSheetController,
    private navCtrl: NavController,
    private dataService: DataService
  ) {}

  ngOnInit() {
    this.loadData();
  }
  ionViewDidEnter() {
    // Este código se ejecutará cada vez que se muestre la vista
    this.loadData();
  }
  loadData() {
    // Suponiendo que obtienes los datos del JSON desde un servicio
    this.dataService.listProtection().subscribe(
      (data: any) => {
        this.dataList = data;
        this.content_loaded = true;
      },
      (error) => {
        console.error('Error al cargar los datos:', error);
      }
    );
  }

  async selectAction() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Choose an action',
      cssClass: 'custom-action-sheet',
      buttons: [
        {
          text: 'Agregar evaluación de protección',
          icon: 'alert-circle-outline',
          handler: async() => {
            await this.navCtrl.navigateForward('/add-protection');
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  filter() {
    // Implementar lógica de filtro si es necesario
  }
}
