import { Component, OnInit, OnDestroy } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent, SpinnerType } from '../../../base/base.component';
import { AuthService } from '../../../services/common/auth.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GoogleSigninButtonModule, SocialAuthService, SocialUser } from '@abacritt/angularx-social-login';
import { UserAuthServiceService } from '../../../services/common/models/user-auth-service.service';
import { Subscription } from 'rxjs';
import { PasswordResetComponent } from '../password-reset/password-reset.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    GoogleSigninButtonModule,
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent extends BaseComponent implements OnInit, OnDestroy {
  // HTML şablonunda kullanılan fare efekt değişkenleri
  mouseX: number = 0;
  mouseY: number = 0;

  private socialAuthSubscription?: Subscription;

  constructor(
    private userAuthService: UserAuthServiceService,
    spinner: NgxSpinnerService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private socialAuthService: SocialAuthService
  ) {
    super(spinner);
  }

  // HTML tarafındaki (mousemove) olayı için
  onMouseMove(event: MouseEvent): void {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;
  }

  ngOnInit(): void {
    this.socialAuthSubscription = this.socialAuthService.authState.subscribe(async (user: SocialUser) => {
      // Çıkış yapıldıysa veya user null/undefined geldiyse işlemi bitir ve spinner'ı kapat
      if (!user) {
        this.hideSpinner(SpinnerType.BallRotate);
        return;
      }

      this.showSpinner(SpinnerType.BallRotate);

      try {
        await this.userAuthService.googleLogin(user, () => {
          this.authService.identityCheck();

          this.activatedRoute.queryParams.subscribe(params => {
            const returnUrl: string = params["returnUrl"];
            if (returnUrl)
              this.router.navigate([returnUrl]);
            else
              this.router.navigate([""]);
          });
        });
      } catch (error) {
        console.error("Google login hatası:", error);
      } finally {
        this.hideSpinner(SpinnerType.BallRotate);
      }
    });
  }

  // HTML tarafındaki (click)="login(...)" butonu için
  async login(usernameOrEmail: string, password: string) {
    this.showSpinner(SpinnerType.BallRotate);
    try {
      await this.userAuthService.login(usernameOrEmail, password, () => {
        this.authService.identityCheck();

        this.activatedRoute.queryParams.subscribe(params => {
          const returnUrl: string = params["returnUrl"];
          if (returnUrl)
            this.router.navigate([returnUrl]);
          else
            this.router.navigate([""]);
        });
      });
    } catch (error) {
      console.error("Login hatası:", error);
    } finally {
      this.hideSpinner(SpinnerType.BallRotate);
    }
  }

  facebookLogin(): void {
    console.log('Facebook ile giriş tetiklendi.');
  }

  ngOnDestroy(): void {
    // Sayfadan ayrılınca aboneliği kapatıyoruz
    if (this.socialAuthSubscription) {
      this.socialAuthSubscription.unsubscribe();
    }
  }
}
