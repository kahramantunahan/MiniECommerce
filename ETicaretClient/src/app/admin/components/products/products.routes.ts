import { Routes } from '@angular/router';
import { ProductsComponent } from './products.component';
import { producerAccessed } from '@angular/core/primitives/signals';

export const routes: Routes = [{
    path: '',
    component: ProductsComponent
  }];