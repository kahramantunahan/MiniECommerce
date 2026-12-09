import { Injectable } from '@angular/core';
import { DialogPosition, MatDialog } from '@angular/material/dialog';
import { ComponentType } from 'ngx-toastr';
import { FileUploadDialogState } from '../../dialogs/file-upload-dialog/file-upload-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class DialogService {

  constructor(private dialog: MatDialog) { }

  openDialog(dialogParameters: Partial<DialogParameters>): void {
    const dialogRef = this.dialog.open(dialogParameters.componentType, {
      data: dialogParameters.data,
      width: dialogParameters.options?.width,
      height: dialogParameters.options?.height,
      maxWidth: '95vw',
      maxHeight: '95vh'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result == dialogParameters.data)
        dialogParameters.afterClosed();
    });
  }
}

export class DialogParameters {
  componentType: ComponentType<any>
  data: any
  afterClosed: () => void;
  options?: Partial<DialogOptions>;
}

export class DialogOptions {
  width?: string = "";
  height?: string = "";
  position?: DialogPosition;
}
