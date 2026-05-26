import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/services/data/data.service';
import { environment } from 'src/environments/environment';
import { ModalController } from '@ionic/angular';
import { ImageModalComponent } from 'src/app/components/image-modal/image-modal.component';

@Component({
  selector: 'app-security-check-details',
  templateUrl: './security-check-details.page.html',
  styleUrls: ['./security-check-details.page.scss'],
})
export class SecurityCheckDetailsPage implements OnInit {
  securityCheck: any;
  rutaImagen = environment.imageUrl + 'api/files/download/';

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private modalController: ModalController
  ) {
    const id = this.route.snapshot.paramMap.get('id');

    // Aquí deberías hacer una llamada al servicio para obtener los detalles del recorrido de seguridad por id
    // Por ahora, asigno el objeto JSON estático para demostración
    this.loadSecurityCheckDetails(id);
  }

  ngOnInit() {
    // Obtener el id de la ruta
    
    const id = this.route.snapshot.paramMap.get('id');

    // Aquí deberías hacer una llamada al servicio para obtener los detalles del recorrido de seguridad por id
    // Por ahora, asigno el objeto JSON estático para demostración
    this.loadSecurityCheckDetails(id);
  }

  loadSecurityCheckDetails(id: string) {
    this.dataService.getSecurityCheckById(id).subscribe((response)=>{
      console.log('segurity',response)
      this.securityCheck=response
    })
  }

  async showFullscreenImage(image: any) {
    const modal = await this.modalController.create({
      component: ImageModalComponent,
      cssClass: 'fullscreen-image-modal',
      componentProps: {
        image: image,
        imageUrl: image.extension !== 'jpg' && image.extension !== 'png' && image.extension !== 'jpeg' ? 
                 'assets/images/logos/document.png' : this.rutaImagen + image.name
      }
    });
    return await modal.present();
  }
}
