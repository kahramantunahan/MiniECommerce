import { Component, Inject } from '@angular/core';
import { BaseDialog } from '../base/base-dialog';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-basketitem-remove-dialog',
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose
  ],
  templateUrl: './basketitem-remove-dialog.component.html',
  styleUrl: './basketitem-remove-dialog.component.scss'
})
export class BasketitemRemoveDialogComponent extends BaseDialog<BasketitemRemoveDialogComponent> {
  readonly BasketItemDeleteState = BasketItemDeleteState;

  constructor(
    dialogRef: MatDialogRef<BasketitemRemoveDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    super(dialogRef);
  }
}

export enum BasketItemDeleteState {
  Yes,
  No
}
