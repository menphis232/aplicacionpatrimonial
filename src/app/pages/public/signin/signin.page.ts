import { Component, OnInit } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import { AuthService } from './services/auth.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
})
export class SigninPage implements OnInit {

  current_year: number = new Date().getFullYear();

  signin_form: UntypedFormGroup;
  submit_attempt: boolean = false;

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private formBuilder: UntypedFormBuilder,
    private toastService: ToastService,
    private router: Router
  ) { }

  ngOnInit() {

    // Setup form
    this.signin_form = this.formBuilder.group({
      email: ['', Validators.compose([Validators.email, Validators.required])],
      password: ['', Validators.compose([ Validators.required])]
    });

    // DEBUG: Prefill inputs
    // this.signin_form.get('email').setValue('john.doe@mail.com');
    // this.signin_form.get('password').setValue('123456');
  }

  // Sign in
  async signIn() {

    this.submit_attempt = true;

    // If email or password empty
    if (this.signin_form.value.email == '' || this.signin_form.value.password == '') {
      this.toastService.presentToast('Error', 'Por favor introduce usuario/contraseña', 'top', 'danger', 2000);

    } else {

      // Proceed with loading overlay
      const loading = await this.loadingController.create({
        cssClass: 'default-loading',
        message: 'Iniciando sesión...',
        spinner: 'crescent'
      });
      await loading.present();

      // TODO: Add your sign in logic
      // ...

      // Fake timeout
      setTimeout(async () => {

        // Sign in success
        await this.router.navigate(['/home']);
        loading.dismiss();
      }, 2000);

    }
  }

  async login() {
    this.authService.logout();

    this.authService.login(this.signin_form.value).subscribe({
      next: async (authData: any) => {
        const user = authData?.user ?? authData?.data?.user;
        const token = authData?.access_token ?? authData?.token ?? authData?.data?.access_token ?? authData?.data?.token;

        if (!user && !token) {
          this.toastService.presentToast('Error', authData?.['message'] || 'Credenciales inválidas', 'top', 'danger', 2000);
          return;
        }

        // Guardar token y usuario de inmediato en localStorage (antes de cualquier await)
        if (token) {
          localStorage.setItem('token', String(token));
        }
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
        }

        const response = await this.authService.setUser({ user, access_token: token, token });
        if (response?.ok !== false) {
          const loading = await this.loadingController.create({
            cssClass: 'default-loading',
            message: 'Iniciando sesión...',
            spinner: 'crescent'
          });
          await loading.present();
          setTimeout(async () => {
            await this.router.navigate(['/home']);
            loading.dismiss();
          }, 500);
        }
      },
      error: error => {
        let message = '';

        switch (error.status) {
          case 401:
            message = 'Autenticación Fallida';
            break;

          default:
            message = 'Error desconocido';
            break;
        }
        this.toastService.presentToast('Error', message, 'top', 'danger', 2000);
     

   
      },
      complete: () => {
        // loading.dismiss();
      }
    });
  }

}
