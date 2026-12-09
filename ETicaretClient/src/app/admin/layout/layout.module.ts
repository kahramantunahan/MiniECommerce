import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from './components/components.module';
import { LayoutComponent } from './layout.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ComponentsModule,
        LayoutComponent
  ],
  exports:[
    LayoutComponent
  ]
})
export class LayoutModule { }
