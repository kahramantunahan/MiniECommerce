import { Component, OnInit, Output, inject } from '@angular/core';
import { BaseDialog } from '../base/base-dialog';
import { MAT_DIALOG_DATA, MatDialog, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FileUploadComponent, FileUploadOptions } from '../../services/common/file-upload/file-upload.component';
import { MatCard, MatCardModule } from '@angular/material/card';
import { NgFor } from '@angular/common';
import { ProductService } from '../../services/common/models/product.service';
import { List_Product_Image } from '../../contracts/list_product_image';
import { NgxSpinner, NgxSpinnerService } from 'ngx-spinner';
import { SpinnerType } from '../../base/base.component';
import { DialogService } from '../../services/common/dialog.service';
import { DeleteDialogComponent, DeleteState } from '../delete-dialog/delete-dialog.component';

declare var $: any;

@Component({
  selector: 'app-select-product-image-dialog',
  imports: [
    NgFor,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    FileUploadComponent,
    MatCardModule,
    FormsModule
  ],
  templateUrl: './select-product-image-dialog.component.html',
  styleUrl: './select-product-image-dialog.component.scss'
})
export class SelectProductImageDialogComponent extends BaseDialog<SelectProductImageDialogComponent> implements OnInit {

  readonly data = inject<any>(MAT_DIALOG_DATA);
  readonly SelectProductImageState = SelectProductImageState;
  
  constructor(dialogRef: MatDialogRef<SelectProductImageDialogComponent>,
    private productService: ProductService,
    private spinner: NgxSpinnerService,
    private dialogService: DialogService
    ) {
    super(dialogRef);
  }
    
  @Output() options: Partial<FileUploadOptions> = {
    accept: ".png, ,jpg, .jpeg, .gif",
    controller: "products",
    action: "upload",
    explanation: "Ürün resimlerini seçiniz.",
    isAdminPage: true,
    queryString: `id=${this.data}`
  };

  images: List_Product_Image[];

  async ngOnInit() {
    this.spinner.show(SpinnerType.BallRotate);
    this.images = await this.productService.readImages(this.data, () => this.spinner.hide(SpinnerType.BallRotate));
  }

  async deleteImage(imageId: string, event: any) {
    this.dialogService.openDialog({
      componentType: DeleteDialogComponent,
      data: DeleteState.Yes,
      afterClosed: async () => {
        this.spinner.show(SpinnerType.BallRotate)
        await this.productService.deleteImage(this.data as string, imageId, () => {
          this.spinner.hide(SpinnerType.BallRotate);
          var card = $(event.srcElement).closest('.product-image-card');
          card.fadeOut(500, () => {
            this.images = this.images.filter(i => i.id !== imageId);
          });
        });
      }
    });
  }

  showCase(imageId: string) {
    this.spinner.show(SpinnerType.BallRotate);
    this.productService.changeShowcaseImage(imageId, this.data as string, () => {
      this.spinner.hide(SpinnerType.BallRotate);

    });
  }

}

export enum SelectProductImageState {
  Close
}
