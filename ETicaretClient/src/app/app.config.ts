import {
  ApplicationConfig,
  provideZoneChangeDetection,
  importProvidersFrom
} from '@angular/core';

import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';
import { routes } from './app.routes';

import {
  provideHttpClient,
  withInterceptors,
  withInterceptorsFromDi,
  HttpInterceptorFn,
  HTTP_INTERCEPTORS
} from '@angular/common/http';

import { JwtModule } from '@auth0/angular-jwt';
import { GoogleLoginProvider, SocialAuthServiceConfig } from '@abacritt/angularx-social-login';
import { HttpErrorHandlerInterceptorService } from './services/common/http-error-handler-interceptor.service';

//JwtModule için local'den token çeken yardımcı fonksiyon
export function tokenGetter() {
  return localStorage.getItem('accessToken');
}

//HTTP Interceptor: Outgoing (giden) tüm HTTP isteklerini yakalar
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  //Hafızadaki token'ı alıyoruz
  const token = localStorage.getItem('accessToken');
  //Token varsa ve istek kendi backend API'mize gidiyorsa Header'a ekle
  if (token && req.url.startsWith('https://localhost:7245/api/')) {
    //İstekler immutable (değiştirilemez) olduğu için isteği klonlayarak Header ekliyoruz
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  //İstegi işlenmiş haliyle bir sonraki adıma/backend'e gönderiyoruz
  return next(req);
};

export const appConfig: ApplicationConfig = {
  providers: [
    //Backend ana URL adresini Global provider olarak tanımlıyoruz
    { provide: 'baseUrl', useValue: 'https://localhost:7245/api' },
    { provide: 'baseSignalRUrl', useValue: 'https://localhost:7245/' },

    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimations(),

    //HttpClient modülüne yazdığımız authInterceptor'ı middleware olarak ekliyoruz
    provideHttpClient(
      withInterceptors([authInterceptor]),
      withInterceptorsFromDi()
    ),

    provideToastr(),

    // Auth0 JWT kütüphanesini uygulamaya entegre ediyoruz
    importProvidersFrom(
      JwtModule.forRoot({
        config: {
          tokenGetter: tokenGetter,
          allowedDomains: ['localhost:7245'] //Bu domaine atılan isteklerde token decode yetkisi tanımlar
        }
      })
    ),

    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        providers: [
          {
            id: GoogleLoginProvider.PROVIDER_ID,
            provider: new GoogleLoginProvider('YOUR_GOOGLE_CLIENT_ID')
          }
        ],
        onError: (err) => console.error(err)
      } as SocialAuthServiceConfig
    },
    { provide: HTTP_INTERCEPTORS, useClass: HttpErrorHandlerInterceptorService, multi: true }

  ]
};
