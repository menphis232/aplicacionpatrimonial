import { Injectable } from '@angular/core'
import { Router } from '@angular/router'
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard  {
  constructor(
    private readonly router: Router,
    private readonly authService: AuthService
  ) { }

  async canActivate(): Promise<boolean> {

    const is_signed_in = !!(await this.authService.getSession());
console.log('esta logeado??',is_signed_in)
    // If not signed in, redirect to signin
    if (!is_signed_in) {
      this.router.navigate(['/signin']);
    }

    return is_signed_in;
  }
}