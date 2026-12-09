import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../../../services/common/models/product.service';
import { List_Product } from '../../../../contracts/list_product';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FileService } from '../../../../services/common/models/file.service';
import { BaseUrl } from '../../../../contracts/base_url';
import { BasketService } from '../../../../services/common/models/basket.service';
import { BaseComponent, SpinnerType } from '../../../../base/base.component';
import { NgxSpinner, NgxSpinnerService } from 'ngx-spinner';
import { Create_Basket_Item } from '../../../../contracts/basket/create_basket_item';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../../../services/ui/custom-toastr.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss'
})
export class ListComponent extends BaseComponent implements OnInit {
  constructor(
    private productService: ProductService,
    private activatedRoute: ActivatedRoute,
    private fileService: FileService,
    private basketService: BasketService,
    spinner: NgxSpinnerService,
    private customToastrService: CustomToastrService
  ){
    super(spinner)
  }

  products: List_Product[] = [];
  currentPageNo: number = 1;
  totalProductCount: number = 0;
  totalPageCount: number = 0;
  pageSize: number = 20;
  pageList: number[] = [];
  baseUrl: BaseUrl;

  async ngOnInit() {
    this.baseUrl = await this.fileService.getBaseStorageUrl();

    this.activatedRoute.params.subscribe(async params => {
      this.currentPageNo = parseInt(params["pageNo"] ?? 1);

      const data: { totalProductCount: number, products: List_Product[] } = await
        this.productService.read(
          this.currentPageNo - 1,
          this.pageSize,
          () => { },
          errorMessage => { }
        );

      this.products = data.products;

      this.products = this.products.map<List_Product>(p => {
        const listProduct: List_Product = {
          id: p.id,
          createdDate: p.createdDate,
          imagePath: p.productImageFiles.length ? p.productImageFiles.find(p => p.showcase).path : "",
          name: p.name,
          price: p.price,
          stock: p.stock,
          updatedDate: p.updatedDate,
          productImageFiles: p.productImageFiles
        }

        return listProduct;
      });

      this.products.forEach((product, i) => {
        let p: any = {
          id : product.id,
          name : product.name,
          price : product.price,
          stock : product.stock,
          updatedDate : product.updatedDate,
          createdDate : product.createdDate, 
          imagePath: product.productImageFiles.length ? product.productImageFiles.find(p => p.showcase).path : ""
        };
      });

      this.totalProductCount = data.totalProductCount;
      this.totalPageCount = Math.ceil(this.totalProductCount / this.pageSize);
      this.pageList = [];
      let startPage: number;
      let endPage: number;

      if (this.totalPageCount <= 7) {
        // Toplam 7 sayfa veya daha az varsa tüm sayfaları göster
        startPage = 1;
        endPage = this.totalPageCount;
      } else {
        // Toplam sayfa 7'den fazla ise aktif sayfayı ortala
        if (this.currentPageNo <= 4) {
          startPage = 1;
          endPage = 7;
        } else if (this.currentPageNo + 3 >= this.totalPageCount) {
          startPage = this.totalPageCount - 6;
          endPage = this.totalPageCount;
        } else {
          startPage = this.currentPageNo - 3;
          endPage = this.currentPageNo + 3;
        }
      }

      // Sayfa listesini doldur
      for (let i = startPage; i <= endPage; i++) {
        this.pageList.push(i);
      }
    });
  }

  async addToBasket(product: List_Product) {
    this.showSpinner(SpinnerType.LineSpinClockwiseFade);
    let _basketItem: Create_Basket_Item = new Create_Basket_Item();
    _basketItem.productId = product.id;
    _basketItem.quantity = 1;
    await this.basketService.add(_basketItem);
    this.hideSpinner(SpinnerType.LineSpinClockwiseFade);
    this.customToastrService.message("Ürün sepete başarıyla eklenmiştir.", "Sepete Eklendi", {
      messageType: ToastrMessageType.Success,
      position: ToastrPosition.TopRight
    });
  }

}
