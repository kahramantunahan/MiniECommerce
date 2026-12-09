import { Component, ElementRef, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BaseDialog } from '../base/base-dialog';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerService } from 'ngx-spinner';
import { QrCodeService } from '../../services/common/qr-code.service';
import { MatFormField, MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { NgxScannerQrcodeComponent, LOAD_WASM } from 'ngx-scanner-qrcode';
import { SpinnerType } from '../../base/base.component';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../services/ui/custom-toastr.service';
import { ProductService } from '../../services/common/models/product.service';

declare var $: any;

@Component({
  selector: 'app-qrcode-reading-dialog',
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    NgxScannerQrcodeComponent
  ],
  templateUrl: './qrcode-reading-dialog.component.html',
  styleUrl: './qrcode-reading-dialog.component.scss'
})

export class QrcodeReadingDialogComponent extends BaseDialog<QrcodeReadingDialogComponent> implements OnInit, OnDestroy {
  constructor(
    dialogRef: MatDialogRef<QrcodeReadingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: string,
    private spinner: NgxSpinnerService,
    private qrCodeService: QrCodeService,
    private toastrService: CustomToastrService,
    private productService: ProductService
    ) {
    super(dialogRef);
  }
    

  @ViewChild("scanner", { static: true }) scanner: NgxScannerQrcodeComponent;
  @ViewChild("txtStock", { static: true }) txtStock: ElementRef;
  private isProcessing = false; // Aynı QR kodun saniyede onlarca kez istek atmasını engeller


  ngOnInit() {
    this.scanner.start();  
  }

  ngOnDestroy(): void {
    this.scanner.stop();  
  }

  //onEvent(e) {
  //  this.spinner.show(SpinnerType.BallRotate)
  //  const data: any = (e as { data: string }).data;
  //  if (data != null && data != "") {
  //    const jsonData = JSON.parse(data);
  //    const stockValue = (this.txtStock.nativeElement as HTMLInputElement).value;

  //    this.productService.updateStockQrCodeToProduct(jsonData.Id, parseInt(stockValue), () => {
  //      $("#btnClose").click();
  //      this.toastrService.message(`${jsonData.Name} ürünün stok bilgisi '${stockValue}' olarak güncellenmiştir.`, "İşlem Başarılı", {
  //        messageType: ToastrMessageType.Success,
  //        position: ToastrPosition.TopRight
  //      });

  //      this.spinner.hide(SpinnerType.BallRotate)
  //    });
  //  }
  //}

  onEvent(e: any) {
    if (this.isProcessing) return;
    const rawData = Array.isArray(e) ? e[0]?.value : (e?.data || e?.value);
    if (!rawData) return;
    try {
      const jsonData = JSON.parse(rawData);
      if (!jsonData?.Id) return; // İlgili ürün QR'ı değilse işlem yapma

      this.isProcessing = true;
      this.spinner.show(SpinnerType.BallRotate);

      const stockValue = (this.txtStock.nativeElement as HTMLInputElement).value;

      this.productService.updateStockQrCodeToProduct(
        jsonData.Id,
        parseInt(stockValue) || 0,
        () => {
          $("#btnClose").click();
          this.toastrService.message(
            `${jsonData.Name} ürünün stok bilgisi '${stockValue}' olarak güncellenmiştir.`,
            "İşlem Başarılı",
            {
              messageType: ToastrMessageType.Success,
              position: ToastrPosition.TopRight
            }
          );
          this.spinner.hide(SpinnerType.BallRotate);
        },
        () => {
          // API hata dönerse spinner'ı kapat ve tekrar okumaya izin ver
          this.spinner.hide(SpinnerType.BallRotate);
          this.isProcessing = false;
        }
      );
    } catch (error) {
      // Okunan veri JSON formatında değilse konsola yaz ve spinner'ı hiç açma
      console.warn("Geçersiz QR formatı:", rawData);
    }
  }

}
