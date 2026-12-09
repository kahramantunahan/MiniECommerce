
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpStatusCode } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../ui/custom-toastr.service';
import { UserAuthServiceService } from './models/user-auth-service.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { SpinnerType } from '../../base/base.component';

@Injectable({
  providedIn: 'root'
})
export class HttpErrorHandlerInterceptorService implements HttpInterceptor {

  constructor(
    private userAuthService: UserAuthServiceService,
    private toastrService: CustomToastrService,
    private router: Router,
    private spinner: NgxSpinnerService
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    return next.handle(req).pipe(catchError(error => {

      if (req.url.includes("refreshtokenlogin")) {
        this.spinner.hide(SpinnerType.LineSpinClockwiseFade);
        return throwError(() => error);
      }

      switch (error.status) {

        case HttpStatusCode.Unauthorized:

          const url = this.router.url;

          if (url.startsWith("/products")) {
            this.toastrService.message(
              "Sepete ürün eklemek için oturum açmalısınız.",
              "Oturum açın",
              {
                messageType: ToastrMessageType.Warning,
                position: ToastrPosition.BottomFullWidth
              }
            );
          } else {
            this.toastrService.message(
              "Oturumunuz sona ermiş veya giriş yapmanız gerekiyor.",
              "Oturum gerekli!",
              {
                messageType: ToastrMessageType.Warning,
                position: ToastrPosition.BottomFullWidth
              }
            );
          }

          const refreshToken = localStorage.getItem("refreshToken");

          if (refreshToken && refreshToken !== "null" && refreshToken !== "undefined") {
            this.userAuthService.refreshTokenLogin(refreshToken);
          }

          break;

        case HttpStatusCode.Forbidden:

          this.toastrService.message(
            "Bu işlemi gerçekleştirmek için yetkiniz bulunmamaktadır!",
            "Yetkisiz erişim!",
            {
              messageType: ToastrMessageType.Warning,
              position: ToastrPosition.BottomFullWidth
            }
          );

          break;

        case HttpStatusCode.InternalServerError:

          this.toastrService.message(
            "Sunucuya erişilemiyor!",
            "Sunucu hatası!",
            {
              messageType: ToastrMessageType.Warning,
              position: ToastrPosition.BottomFullWidth
            }
          );

          break;

        case HttpStatusCode.BadRequest:

          this.toastrService.message(
            "Geçersiz istek yapıldı!",
            "Geçersiz istek!",
            {
              messageType: ToastrMessageType.Warning,
              position: ToastrPosition.BottomFullWidth
            }
          );

          break;

        case HttpStatusCode.NotFound:

          this.toastrService.message(
            "Aradığınız sayfa bulunamadı!",
            "Sayfa bulunamadı!",
            {
              messageType: ToastrMessageType.Warning,
              position: ToastrPosition.BottomFullWidth
            }
          );

          break;

        default:

          this.toastrService.message(
            "Beklenmeyen bir hata meydana gelmiştir!",
            "Hata!",
            {
              messageType: ToastrMessageType.Warning,
              position: ToastrPosition.BottomFullWidth
            }
          );

          break;
      }

      this.spinner.hide(SpinnerType.LineSpinClockwiseFade);

      return throwError(() => error);
    }));
  }
}
