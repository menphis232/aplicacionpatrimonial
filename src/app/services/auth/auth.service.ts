import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
// import { Storage } from '@ionic/storage';
import { Subject, Observable, from } from 'rxjs';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  user: Subject<any> = new Subject<any>();

  constructor(   public http: HttpClient,
    // private storage: Storage,
  private router:Router) { }

    /**
   * Login
   * @param auth AuthService
   */
  login(auth) {
    return this.http.post('auth/login', {
      email: auth.email,
      password: auth.password,
    });
  }

  /**
   * Logout
   */
  logout() {
    this.user.next({});
    // this.storage.remove('token');
    // this.storage.remove('user');
  }

  /**
   * Set user
   * @param authData Autentication Data
   */
  async setUser(authData) {
    // const setUser = await this.storage.set('user', authData['user']);
    this.user.next(authData['user']);
    // const setToken = await this.storage.set('token', authData['access_token']);

    return new Promise((resolve) => {
      // resolve({ user: setUser, token: setToken, ok: true });
    });
  }

  /**
   * Obtener el usuario actual
   */
  getUser(){
    // return from(this.storage.get('user')).pipe(
    //   catchError((error) => {
    //     console.error(error);
    //     return throwError(error);
    //   })
    // );
  }

  /**
   * Obtener el Token
   */
  getToken() {
    // return this.storage.get('token');
  }

  /**
   * Verificación si el usuario está logueado
   */
  async isLogged() {
    // let r = await this.storage.get('token');
    // return r ? true : false;
  }

  /**
   * Verificador de rol
   * @param roleName Nombre del Rol
   */
  // async checkRol(roleName: string) {
  //   const u = await this.storage.get('user');
  //   if (u['roles'].filter((r) => r.name === roleName)) {
  //     return true;
  //   }
  //   return false;
  // }

  /**
   * Refrescador del Token
   */
  // async refreshToken(): Promise<any> {
  //   const userData = () => {
  //     return this.getUser().toPromise();
  //   };
  //   const data = await userData();
  //   return await this.http
  //     .post('auth/refresh_token', { user: data['id'] })
  //     .toPromise();
  // }
  async getSession() {
    // Verificar si existe un token de sesión almacenado
    const token =  localStorage.getItem('token');
    
    if (token) {
      // Si existe un token, devolver la sesión
     
      return true;
    } else {
      // Si no existe un token, la sesión no está activa
      return false;
    }
  }

  // Sign in
  async signIn(email: string, password: string) {

    // Sample only - remove this after real authentication / session
    let sample_user = {
      email: email,
      password: password
    }

    return sample_user;
  }

  // Sign up
  async signUp(email: string, password: string) {

    // Sample only - remove this after real authentication / session
    let sample_user = {
      email: email,
      password: password
    }

    return sample_user;
  }

  // Sign out
  async signOut() {

    // ...
    // clean subscriptions / local storage etc. here
    // ...

    // Navigate to sign-in
    localStorage.clear()
    this.router.navigateByUrl('/signin');
  }

}
