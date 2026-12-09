import { ComponentFactoryResolver, Injectable, ViewContainerRef } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DynamicLoadComponentService {

  //ViewContainerRef: Dinamik yüklenecek componenti içinde barındıran container. (Her yüklemede önceki viewleri clear etmemiz gerekir)
  //ComponentFactory: Componentlerin instancelarını oluşturmak için kullanılan obje.
  //ComponentFactoryResolver: Belirli bir component için ComponentFactoryi resolve eden sınıf. İçerisindeki resolveComponentFactory fonksiyonu aracılığıyla ilgili componente dair bir ComponentFactory nesnesi oluşturup döner.

  constructor() { }

  async loadComponent(component: ComponentType, viewContainerRef: ViewContainerRef) {
    let _component: any = null;
    switch (component) {
      case ComponentType.BasketsComponent:
        _component = (await import("../../ui/components/baskets/baskets.component")).BasketsComponent;
        break;
    }

    viewContainerRef.clear();
    return viewContainerRef.createComponent(_component)
  }

}

export enum ComponentType {
  BasketsComponent
}
