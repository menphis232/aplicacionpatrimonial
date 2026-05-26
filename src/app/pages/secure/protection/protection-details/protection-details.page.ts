import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DataService } from 'src/app/services/data/data.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-protection-details',
  templateUrl: './protection-details.page.html',
  styleUrls: ['./protection-details.page.scss'],
})
export class ProtectionDetailsPage implements OnInit {
  vulnerability: any;
  rutaImagen=environment.apiurl+'files/download/';
  constructor(
    private route: ActivatedRoute,
    private vulnerabilityService: DataService
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.vulnerabilityService.getProtection(id).subscribe(data => {
      this.vulnerability = data.data;

      console.log('pa ve ',this.vulnerability)
    });
  }
}
