import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
usuario
  constructor(
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.usuario=JSON.parse(localStorage.getItem('user'))
  }

  // Sign out
  signOut() {
    this.authService.signOut();
  }

}
