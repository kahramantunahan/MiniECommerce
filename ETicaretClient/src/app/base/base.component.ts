import { Component } from '@angular/core';
import { NgxSpinner, NgxSpinnerService } from 'ngx-spinner';


export class BaseComponent {
  constructor(private spinner: NgxSpinnerService) { }

  showSpinner(sipnnerNameType: SpinnerType){
    this.spinner.show(sipnnerNameType);
    /*setTimeout(() => this.hideSpinner(sipnnerNameType), 1000);*/
  }

  hideSpinner(sipnnerNameType: SpinnerType){
    this.spinner.hide(sipnnerNameType)
  }
  
}

export enum SpinnerType{
  LineSpinClockwiseFade = "s1",
  BallRotate = "s2",
  Timer = "s3"
}
