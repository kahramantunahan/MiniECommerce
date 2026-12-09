import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../../entities/user';
import { UserService } from '../../../services/common/models/user.service';
import { Create_User } from '../../../contracts/users/create_user';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../../services/ui/custom-toastr.service';
import { MessageType } from '../../../services/admin/alertify.service';
import { BaseComponent } from '../../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent extends BaseComponent implements OnInit {
  frm: FormGroup;
  submitted: boolean = false;

  // Mouse takibi için koordinatlar
  mouseX = -500;
  mouseY = -500;

  constructor(private formBuilder: FormBuilder, private userService: UserService, private toastrService: CustomToastrService, spinner: NgxSpinnerService) {
    super(spinner)
  }

  ngOnInit(): void {
    this.frm = this.formBuilder.group({
      nameSurname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      username: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(50)]],
      password: ['', [Validators.required, Validators.maxLength(50)]],
      passwordConfirm: ['', [Validators.required, Validators.maxLength(50)]]
    }, {
      validators: (form) => {
        const password = form.get('password')?.value;
        const passwordConfirm = form.get('passwordConfirm')?.value;

        return password === passwordConfirm ? null : { notSame: true };
      }
    });
  }

  // Mouse hareketini dinleyerek spot ışığını günceller
  onMouseMove(event: MouseEvent) {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;
  }

  get component() {
    return this.frm.controls;
  }

  async onSubmit(user: User) {
    this.submitted = true;

    if (this.frm.invalid) 
      return;
    
    const result: Create_User = await this.userService.create(user);

    if (result.succeeded) {
      this.toastrService.message(result.message, "Kullanıcı kaydı başarılı.", {
        messageType: ToastrMessageType.Success,
        position: ToastrPosition.TopFullWidth
      })
    }
    else {
      this.toastrService.message(result.message, "Kullanıcı kaydı başarısız.", {
        messageType: ToastrMessageType.Error,
        position: ToastrPosition.TopFullWidth
      })
    }
  }
}
