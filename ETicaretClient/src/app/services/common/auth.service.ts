  import { Injectable } from '@angular/core';
  import { JwtHelperService } from '@auth0/angular-jwt';

  @Injectable({
    providedIn: 'root'
  })
  export class AuthService {

    constructor(private jwtHelper: JwtHelperService) { }

    //Kullanıcının token'ını kontrol edip oturum açıp açmadığını doğrulayan metot
    identityCheck() {
      const token: string = localStorage.getItem("accessToken");
      let expired: boolean;
      try {
        expired = this.jwtHelper.isTokenExpired(token); //Tokenın süresinin dolup dolmadığını kontrol eder.
      } catch {
        expired = true; //Token geçersizse veya kontrol sırasında hata oluşursa süresi dolmuş kabul eder.
      }
      _isAuthenticated = token != null && !expired; //Token varsa ve süresi dolmamışsa kullanıcıyı giriş yapmış kabul eder.
    }

    //Kullanıcının giriş yapıp yapmadığı bilgisini döndürür.
    get isAuthenticated(): boolean {
      return _isAuthenticated;
    }
  }
  //Kullanıcının kimlik doğrulama durumunu tutar.
  export let _isAuthenticated: boolean;
