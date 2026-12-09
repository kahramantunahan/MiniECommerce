import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { BaseComponent, SpinnerType } from '../../../base/base.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import { ListComponent } from './list/list.component';

@Component({
  selector: 'app-orders',
  imports: [
    MatSidenavModule,
    ListComponent
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent extends BaseComponent implements OnInit {

      constructor(spinner: NgxSpinnerService) {
        super(spinner)
     }
    
      ngOnInit(): void {
        /*this.showSpinner(SpinnerType.LineSpinClockwiseFade)*/
      }
}
