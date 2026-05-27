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
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.loadSecurityCheckDetails(id);
  }

  loadSecurityCheckDetails(id: string) {
    this.dataService.getSecurityCheckById(id).subscribe((response) => {
      this.securityCheck = response;
    });
  }

  get anomalyCount(): number {
    if (!this.securityCheck?.safety_tour_details) return 0;
    return this.securityCheck.safety_tour_details.filter((d: any) => d.has_anomaly).length;
  }

  get totalFiles(): number {
    if (!this.securityCheck?.safety_tour_details) return 0;
    return this.securityCheck.safety_tour_details.reduce(
      (sum: number, d: any) => sum + (d.files?.length || 0), 0
    );
  }

  formatDuration(seconds: number): string {
    if (!seconds) return '0m';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return `${seconds}s`;
  }

  getAnswerLabel(answer: any): string {
    if (answer === 1 || answer === true) return 'Sí';
    if (answer === 0 || answer === false) return 'No';
    return 'N/A';
  }

  isImage(file: any): boolean {
    const ext = (file?.extension || '').toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
  }

  async showFullscreenImage(image: any) {
    const modal = await this.modalController.create({
      component: ImageModalComponent,
      cssClass: 'fullscreen-image-modal',
      componentProps: {
        image: image,
        imageUrl: this.isImage(image) ? this.rutaImagen + image.name : 'assets/images/logos/document.png'
      }
    });
    return await modal.present();
  }
}
