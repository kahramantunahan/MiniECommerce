import { Component, ViewChild } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { AuthService } from './services/common/auth.service';
import { CommonModule } from '@angular/common';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from './services/ui/custom-toastr.service';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import { SpinnerType } from './base/base.component'; 
import { HttpClientService } from './services/common/http-client.service';
import { ComponentType, DynamicLoadComponentService } from './services/common/dynamic-load-component.service';
import { DynamicLoadComponentDirective } from './directives/common/dynamic-load-component.directive';

declare var $: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgxSpinnerModule,
    DynamicLoadComponentDirective
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  @ViewChild(DynamicLoadComponentDirective, { static: false })
  dynamicLoadComponentDirective: DynamicLoadComponentDirective;

  constructor(
    public authService: AuthService,
    private toastrService: CustomToastrService,
    private router: Router,
    private socialAuthService: SocialAuthService,
    private spinner: NgxSpinnerService,
    private httpClientService: HttpClientService,
    private dynamicLoadComponentService: DynamicLoadComponentService
  ) {
    
    authService.identityCheck();
  }

  async signOut() {
    this.spinner.show(SpinnerType.BallRotate);

    try {
      //LocalStorage'daki JWT token'ları temizle
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      //Google / Social Auth Oturumunu Kapat
      await this.socialAuthService.signOut();
    } catch (error) {
      console.log("Social Auth oturumu kapalı veya normal giriş yapılmış.");
    } finally {
      //Hata alsa da almasa da kimlik kontrolü yap, yönlendir ve spinner'ı KAPAT
      this.authService.identityCheck();

      await this.router.navigate([""]);

      this.spinner.hide(SpinnerType.BallRotate);

      this.toastrService.message("Oturumunuz başarıyla kapatılmıştır.", "Oturum Sonlandırıldı.", {
        messageType: ToastrMessageType.Warning,
        position: ToastrPosition.TopRight
      });
    }
  }

  loadComponent() {
    this.dynamicLoadComponentService.loadComponent(ComponentType.BasketsComponent, this.dynamicLoadComponentDirective.viewContainerRef);
  }

}
