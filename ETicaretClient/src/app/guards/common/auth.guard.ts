import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { SpinnerType } from '../../base/base.component';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../services/ui/custom-toastr.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { _isAuthenticated } from '../../services/common/auth.service';

// Sayfalara erişim izni olup olmadığını kontrol eden Guard (CanActivateFn)
export const authGuard: CanActivateFn = (route, state) => {
  const jwtHelper: JwtHelperService = inject(JwtHelperService);
  const router: Router = inject(Router);
  const toastrService: CustomToastrService = inject(CustomToastrService);
  const spinner: NgxSpinnerService = inject(NgxSpinnerService);

  spinner.show(SpinnerType.BallRotate);
  //const token: string = localStorage.getItem("accessToken");

  //let expired: boolean;
  //try {
  //  expired = jwtHelper.isTokenExpired(token);
  //} catch {
  //  expired = true;
  //}

  if (!_isAuthenticated) {
    router.navigate(["login"], { queryParams: { returnUrl: state.url } }) //Gitmek istenilen componenetin urli. Otomatik yönlendirme için
    toastrService.message("Oturum açmanız gerekiyor!", "Yetkisiz Erişim", {
      messageType: ToastrMessageType.Warning,
      position: ToastrPosition.TopRight
    })
  }

  spinner.hide(SpinnerType.BallRotate);
  return true;
};
