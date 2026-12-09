import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BaseComponent, SpinnerType } from '../../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserAuthServiceService } from '../../../services/common/models/user-auth-service.service';
import { AlertifyService, MessageType, Position } from '../../../services/admin/alertify.service';

@Component({
  selector: 'app-password-reset',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './password-reset.component.html',
  styleUrl: './password-reset.component.scss'
})
export class PasswordResetComponent extends BaseComponent {
  constructor(spinner: NgxSpinnerService, private userAuthService: UserAuthServiceService, private alertifyService: AlertifyService) {
    super(spinner)
  }

  passwordReset(email: string) {
    this.showSpinner(SpinnerType.BallRotate)
    this.userAuthService.passwordReset(email, () => {
      this.alertifyService.message("Lütfen mail adresinizi kontrol ediniz.", {
        messageType: MessageType.Notify,
        position: Position.TopRight,
        dismissOthers: false
      });
      this.hideSpinner(SpinnerType.BallRotate)
    });
  }
}
