import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from 'src/environments/environment';
import { DataService } from 'src/app/services/data/data.service';
import { ModalController } from '@ionic/angular';
import { ImageModalComponent } from 'src/app/components/image-modal/image-modal.component';

@Component({
  selector: 'app-incident-details',
  templateUrl: './incident-details.page.html',
  styleUrls: ['./incident-details.page.scss'],
})
export class IncidentDetailsPage implements OnInit {
  incident: any;
  rutaImagen=environment.imageUrl+'files/download/';
  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private modalController: ModalController
  ) { }

  ngOnInit() {
    const incidentId = this.route.snapshot.paramMap.get('id');
    this.loadIncidentDetails(incidentId);
  }

  loadIncidentDetails(id: string) {
    // Aquí deberías implementar la lógica para obtener los datos del incidente según el id
    // Por simplicidad, usamos los datos proporcionados directamente

    this.dataService.getIncident(id).subscribe((response)=>{
      console.log('incidente',response.data)
      this.incident=response.data
      
      // Debug para verificar los campos condicionales
      if (this.incident.department_description) {
        console.log('Descripción del área encontrada:', this.incident.department_description);
      }
      if (this.incident.incidence_type_description) {
        console.log('Descripción del tipo de incidencia encontrada:', this.incident.incidence_type_description);
      }
    })

  }

  async showFullscreenImage(image: any) {
    const modal = await this.modalController.create({
      component: ImageModalComponent,
      cssClass: 'fullscreen-image-modal',
      componentProps: {
        image: image,
        imageUrl: image.extension !== 'jpg' && image.extension !== 'png' && image.extension !== 'jpeg' ? 
                 'assets/logos/logo.png' : this.rutaImagen + image.name
      }
    });
    return await modal.present();
  }

  onImageError(event: any, foto: any) {
    console.error('Error al cargar la imagen:', foto.name, event);
    
    // Evitar bucle infinito - si ya es el placeholder, no cambiar
    if (event.target.src.includes('logo.png')) {
      return;
    }
    
    // Mostrar imagen de error o placeholder
    event.target.src = 'assets/logos/logo.png';
  }
}
