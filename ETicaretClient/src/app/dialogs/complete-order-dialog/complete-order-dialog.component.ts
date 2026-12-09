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

export enum OrderCompleteState {
  Yes,
  No
}

@Component({
  selector: 'app-complete-order-dialog',
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose
  ],
  templateUrl: './complete-order-dialog.component.html',
  styleUrl: './complete-order-dialog.component.scss'
})
export class CompleteOrderDialogComponent extends BaseDialog<CompleteOrderDialogComponent> {
  readonly orderCompleteState = OrderCompleteState;

  constructor(
    dialogRef: MatDialogRef<CompleteOrderDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    super(dialogRef);
  }
}
