import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
// import { Storage } from '@ionic/storage';
import { Subject, Observable, from } from 'rxjs';
import { catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root'
})

export class AuthService {

  user: Subject<any> = new Subject<any>();
  api=environment.apiurl

  constructor(   public http: HttpClient,
    // private storage: Storage
  ) { }

    /**
   * Login
   * @param auth AuthService
   */
  login(auth) {
    return this.http.post(this.api+'auth/login', {
      email: auth.email,
      password: auth.password,
    });
  }

  /**
   * Logout
   */
  logout() {
    this.user.next({});
    localStorage.removeItem('token');
    localStorage.removeItem('user');
   
  }

  /**
   * Set user
   * @param authData Autentication Data (puede traer access_token o token)
   */
  async setUser(authData: any) {
    const user = authData['user'] || authData['data']?.user;
    const token = authData['access_token'] ?? authData['token'] ?? authData['data']?.access_token ?? authData['data']?.token;

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      this.user.next(user);
    }
    if (token) {
      localStorage.setItem('token', String(token));
    }

    return Promise.resolve({ user: !!user, token: !!token, ok: !!(user && token) });
  }

  /**
   * Obtener el usuario actual
   */
  getUser(): Observable<any> {
    return from(localStorage.getItem('user')).pipe(
      catchError((error) => {
        console.error(error);
        return throwError(error);
      })
    );
  }

  /**
   * Obtener el Token
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Verificación si el usuario está logueado
   */
  async isLogged() {
    let r = await localStorage.getItem('token');
    return r ? true : false;
  }

  /**
   * Verificador de rol
   * @param roleName Nombre del Rol
   */
  async checkRol(roleName: string) {
    const u = await localStorage.getItem('user');
    if (u['roles'].filter((r) => r.name === roleName)) {
      return true;
    }
    return false;
  }

  /**
   * Refrescador del Token
   */
  async refreshToken(): Promise<any> {
    const userData = () => {
      return this.getUser().toPromise();
    };
    const data = await userData();
    return await this.http
      .post('auth/refresh_token', { user: data['id'] })
      .toPromise();
  }
}
