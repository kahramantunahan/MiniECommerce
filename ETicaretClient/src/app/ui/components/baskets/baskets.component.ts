import { Component, OnInit } from '@angular/core';
import { BaseComponent, SpinnerType } from '../../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { BasketService } from '../../../services/common/models/basket.service';
import { List_Basket_Item } from '../../../contracts/basket/list_basket_item';
import { NgFor } from '@angular/common';
import { Update_Basket_Item } from '../../../contracts/basket/update_basket_item';
import { DialogService } from '../../../services/common/dialog.service';
import { OrderService } from '../../../services/common/models/order.service';
import { Create_Order } from '../../../contracts/order/create_order';
import { CustomToastrService, ToastrMessageType, ToastrPosition } from '../../../services/ui/custom-toastr.service';
import { MessageType } from '@microsoft/signalr';
import { Router } from '@angular/router';
import { BasketItemDeleteState, BasketitemRemoveDialogComponent } from '../../../dialogs/basketitem-remove-dialog/basketitem-remove-dialog.component';
import { ShoppingCompleteDialogComponent, shoppingCompleteState } from '../../../dialogs/shopping-complete-dialog/shopping-complete-dialog.component';
import { async } from 'rxjs';

declare var $: any;

@Component({
  selector: 'app-baskets',
  imports: [
    NgFor
  ],
  templateUrl: './baskets.component.html',
  styleUrl: './baskets.component.scss'
})
export class BasketsComponent extends BaseComponent implements OnInit {
  constructor(spinner: NgxSpinnerService, private basketService: BasketService, private dialogService: DialogService, private orderService: OrderService, private toastrService: CustomToastrService, private router: Router) {
    super(spinner)
  }

  basketItems: List_Basket_Item[];

  async ngOnInit() {
    this.showSpinner(SpinnerType.LineSpinClockwiseFade);
    this.basketItems = await this.basketService.get()
    this.hideSpinner(SpinnerType.LineSpinClockwiseFade);
  }

  async changeQuantity(object: any) {
    this.showSpinner(SpinnerType.LineSpinClockwiseFade)
    const basketItemId: string = object.target.attributes["id"].value;
    const quantity: number = object.target.value;
    const basketItem: Update_Basket_Item = new Update_Basket_Item();
    basketItem.basketItemId = basketItemId;
    basketItem.quantity = quantity;
    await this.basketService.updateQuantity(basketItem);
    this.hideSpinner(SpinnerType.LineSpinClockwiseFade)
  }

  async removeBasketItem(basketItemId: string) {
    this.dialogService.openDialog({
      componentType: BasketitemRemoveDialogComponent,
      data: BasketItemDeleteState.Yes,
      afterClosed: async () => {
        this.showSpinner(SpinnerType.LineSpinClockwiseFade);
        await this.basketService.remove(basketItemId);
        var a = $("." + basketItemId)
        $("." + basketItemId).fadeOut(500, () => this.hideSpinner(SpinnerType.LineSpinClockwiseFade));
        $("#basketModal").modal("show");
      }
    });
 
  };

  async shoppingComplete() {
    this.dialogService.openDialog({
      componentType: ShoppingCompleteDialogComponent,
      data: shoppingCompleteState.Yes,
      afterClosed: async () => {
        $("#basketModal").modal("hide");
        this.showSpinner(SpinnerType.LineSpinClockwiseFade);
        const order: Create_Order = new Create_Order();
        order.address = "Ankara / Turkiye";
        order.description = "Örnek sipariş açıklaması. Örnek sipariş açıklaması. Örnek sipariş açıklaması."
        await this.orderService.create(order);
        this.hideSpinner(SpinnerType.LineSpinClockwiseFade);
        this.toastrService.message("Sipariş alınmıştır.", "İşlem başarılı.", {
          messageType: ToastrMessageType.Info,
          position: ToastrPosition.TopRight
        })
        this.router.navigate(["/"]);
      }
    }); 
  }

}

