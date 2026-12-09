import { Component, OnInit, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { AlertifyService, MessageType, Position } from '../../../../services/admin/alertify.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { BaseComponent, SpinnerType } from '../../../../base/base.component';
import { CommonModule } from '@angular/common';
import { DeleteDirective } from '../../../../directives/admin/delete.directive';
import { List_Order } from '../../../../contracts/order/list_order';
import { OrderService } from '../../../../services/common/models/order.service';
import { DialogService } from '../../../../services/common/dialog.service';
import { OrderDetailDialogComponent } from '../../../../dialogs/order-detail-dialog/order-detail-dialog.component';
 
declare var $: any;

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    DeleteDirective
  ],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss'
})
export class ListComponent extends BaseComponent implements OnInit {
  constructor(
    spinner: NgxSpinnerService,
    private orderService: OrderService,
    private alertifyService: AlertifyService,
    private dialogService: DialogService
  ) {
    super(spinner);
  }

  displayedColumns: string[] = ['orderCode', 'userName', 'totalPrice', 'createdDate', 'completed','viewdetail', 'delete'];
  dataSource: MatTableDataSource<List_Order> = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  async getOrders() {
    this.showSpinner(SpinnerType.BallRotate);
    const pageIndex = this.paginator ? this.paginator.pageIndex : 0;
    const pageSize = this.paginator ? this.paginator.pageSize : 5;

    const allOrders: { totalOrderCount: number; orders: List_Order[] } =
      await this.orderService.getAllOrders(
        pageIndex,
        pageSize,
        () => this.hideSpinner(SpinnerType.BallRotate),
        (errorMessage: any) => this.alertifyService.message(errorMessage.message, {
          dismissOthers: true,
          messageType: MessageType.Error,
          position: Position.TopCenter
        })
      );

    this.dataSource = new MatTableDataSource<List_Order>(allOrders.orders);

    if (this.paginator) {
      this.paginator.length = allOrders.totalOrderCount;
    }
  }

  async pageChanged() {
    await this.getOrders();
  }

  async ngOnInit() {
    await this.getOrders();
  }

  showDetail(id: string) {
    this.dialogService.openDialog({
      componentType: OrderDetailDialogComponent,
      data: id,
      options: {
        width: '75%'
      }
    });
  }

}
