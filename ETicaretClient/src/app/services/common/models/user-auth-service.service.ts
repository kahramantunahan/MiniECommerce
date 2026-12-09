import { SocialUser } from '@abacritt/angularx-social-login';
import { Injectable } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { Token_Response } from '../../../contracts/token/tokenResponse';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../ui/custom-toastr.service';
import { HttpClientService } from '../http-client.service';

@Injectable({
  providedIn: 'root'
})
export class UserAuthServiceService {

  constructor(private httpClientService: HttpClientService, private toastrService: CustomToastrService) { }

  // Giriş İşlemi: Kullanıcı bilgilerini backend'e gönderir ve Token alır.
  async login(userNameOrEmail: string, password: string, callBackFunction?: () => void): Promise<any> {
    const observable: Observable<any | Token_Response> = this.httpClientService.post<any | Token_Response>({
      action: "Login",
      controller: "auth",
    }, { userNameOrEmail, password });

    const tokenResponse: Token_Response = await firstValueFrom(observable) as Token_Response;

    if (tokenResponse) {
      localStorage.setItem("accessToken", tokenResponse.token.accessToken);
      localStorage.setItem("refreshToken", tokenResponse.token.refreshToken);

      this.toastrService.message("Kullanıcı girişi sağlanmıştır.", "Giriş Başarılı", {
        messageType: ToastrMessageType.Success,
        position: ToastrPosition.TopRight
      });
    }

    // Güvenli çağırma (Callback parametre verilmediğinde hata vermez)
    if (callBackFunction) {
      callBackFunction();
    }
  }

  async googleLogin(user: SocialUser, callBackFunction?: () => void): Promise<any> {
    const observable: Observable<SocialUser | Token_Response> = this.httpClientService.post<SocialUser | Token_Response>({
      controller: "auth",
      action: "google-login",
    }, user);

    const tokenResponse: Token_Response = await firstValueFrom(observable) as Token_Response;

    if (tokenResponse) {
      localStorage.setItem("accessToken", tokenResponse.token.accessToken);
      localStorage.setItem("refreshToken", tokenResponse.token.refreshToken);

      this.toastrService.message("Google hesabı ile giriş sağlanmıştır.", "Giriş Başarılı", {
        messageType: ToastrMessageType.Success,
        position: ToastrPosition.TopRight
      });
    }

    if (callBackFunction) {
      callBackFunction();
    }
  }

  async refreshTokenLogin(refreshToken: string, callBackFunction?: (state: boolean) => void): Promise<any> {
    const observable: Observable<any | Token_Response> = this.httpClientService.post({
      action: "refreshtokenlogin",
      controller: "auth"
    }, { refreshToken: refreshToken });

    try {
      const tokenResponse: Token_Response = await firstValueFrom(observable) as Token_Response;

      if (tokenResponse) {
        localStorage.setItem("accessToken", tokenResponse.token.accessToken);
        localStorage.setItem("refreshToken", tokenResponse.token.refreshToken);
      }

      if (callBackFunction) {
        callBackFunction(tokenResponse ? true : false);
      }
    } catch (error) {
      if (callBackFunction) {
        callBackFunction(false);
      }
    }
  }

  async passwordReset(email: string, callBackFunction?: () => void) {
    const observable: Observable<any> = this.httpClientService.post({
      controller: "auth",
      action: "password-reset",
    }, { email: email });
    await firstValueFrom(observable);
    callBackFunction();
  }

  async verifyResetToken(resetToken: string, userId: string, callBackFunction?: () => void) {
    const observable: Observable<any> = this.httpClientService.post({
      controller: "auth",
      action: "verify-reset-token",
    }, { resetToken: resetToken, userId: userId }
    );
    const state: boolean = await firstValueFrom(observable);
    callBackFunction();
    return state;
  }

}
