import { CommonModule, NgFor } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatListModule, MatSelectionList } from '@angular/material/list';
import { BaseDialog } from '../base/base-dialog';
import { NgxSpinnerService } from 'ngx-spinner';
import { AuthorizationEndpointService } from '../../services/common/models/authorization-endpoint.service';
import { SpinnerType } from '../../base/base.component';
import { UserService } from '../../services/common/models/user.service';
import { List_Role } from '../../contracts/role/List_Role';
import { RoleService } from '../../services/common/models/role.service';

@Component({
  selector: 'app-authorize-user-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatBadgeModule,
    MatListModule,
    CommonModule,
    NgFor
  ],
  templateUrl: './authorize-user-dialog.component.html',
  styleUrl: './authorize-user-dialog.component.scss'
})
export class AuthorizeUserDialogComponent extends BaseDialog<AuthorizeUserDialogComponent> implements OnInit {
  constructor(
    dialogRef: MatDialogRef<AuthorizeUserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private roleService: RoleService,
    private userService: UserService,
    private spinner: NgxSpinnerService,
    private authorizationEndpointService: AuthorizationEndpointService
  ) {
    super(dialogRef);
  }

  roles: { data: List_Role[], totalCount: number };
  assignedRoles: Array<string>;
  listRoles: { name: string, selected: boolean }[];

  async ngOnInit() {
    this.spinner.show(SpinnerType.BallRotate)
    this.assignedRoles = await this.userService.getRolesToUser(this.data, () => this.spinner.hide(SpinnerType.BallRotate));

    this.roles = await this.roleService.getRoles(-1, -1);

    this.listRoles = this.roles.data.map((r: any) => {
      return {
        name: r.name,
        selected: this.assignedRoles?.indexOf(r.name) > -1
      }
    });
  }

  assignRoles(rolesComponent: MatSelectionList) {
    const roles: string[] = rolesComponent.selectedOptions.selected.map(o => o.value);
    this.spinner.show(SpinnerType.BallRotate);

    this.userService.assignRoleToUser(this.data, roles,
      () => {
        this.spinner.hide(SpinnerType.BallRotate);
        this.dialogRef.close(this.data);
      },
      error => {
        this.spinner.hide(SpinnerType.BallRotate);
      }
    );
  }
}
