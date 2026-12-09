import { Component, Inject, OnInit } from '@angular/core';
import { BaseDialog } from '../base/base-dialog';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatListModule, MatSelectionList } from '@angular/material/list';
import { CommonModule, NgFor } from '@angular/common';
import { RoleService } from '../../services/common/models/role.service';
import { List_Role } from '../../contracts/role/List_Role';
import { SpinnerType } from '../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { AuthorizationEndpointService } from '../../services/common/models/authorization-endpoint.service';

@Component({
  selector: 'app-authorize-menu-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatBadgeModule,
    MatListModule,
    CommonModule,
    NgFor
  ],
  templateUrl: './authorize-menu-dialog.component.html',
  styleUrl: './authorize-menu-dialog.component.scss'
})
export class AuthorizeMenuDialogComponent extends BaseDialog<AuthorizeMenuDialogComponent> implements OnInit {
  constructor(
    dialogRef: MatDialogRef<AuthorizeMenuDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private roleService: RoleService,
    private spinner: NgxSpinnerService,
    private authorizationEndpointService: AuthorizationEndpointService
  ) {
    super(dialogRef);
  }

  roles: { data: List_Role[], totalCount: number };
  assignedRoles: Array<string>;
  listRoles: { name: string, selected: boolean }[];

  async ngOnInit() {
    this.assignedRoles = await this.authorizationEndpointService.getRolesToEndpoint(this.data.code, this.data.menuName);

    this.roles = await this.roleService.getRoles(-1, -1);

    this.listRoles = this.roles.data.map((r: any) => {
      return {
        name: r.name,
        selected: this.assignedRoles?.indexOf(r.name) > -1
      }
    }); 
  }
   
  assignRoles(rolesComponent: MatSelectionList) {
    const roles: string[] = rolesComponent.selectedOptions.selected.map(o => o.value.name);
    this.spinner.show(SpinnerType.BallRotate);
    this.authorizationEndpointService.assignRoleEndpoint(roles, this.data.code, this.data.menuName,
      () => {
        this.spinner.hide(SpinnerType.BallRotate);
      }, error => {

      })
  }
}



export enum AuthorizeMenuState {
  Yes,
  No
}
