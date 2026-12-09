import { Routes } from '@angular/router';
import { LayoutComponent } from './admin/layout/layout.component';
import { DashboardComponent } from './admin/components/dashboard/dashboard.component';
import { HomeComponent } from './ui/components/home/home.component';
import { authGuard } from './guards/common/auth.guard';

export const routes: Routes = [
    { path : "admin", component: LayoutComponent, children: [
      { path: "", component: DashboardComponent, canActivate: [authGuard] },
      { path: "customers", loadChildren: () => import("./admin/components/customers/customers.routes").then(routes => routes.routes), canActivate: [authGuard] },
      { path: "products", loadChildren: () => import("./admin/components/products/products.routes").then(routes => routes.routes), canActivate: [authGuard] },
      { path: "orders", loadChildren: () => import("./admin/components/orders/orders.routes").then(routes => routes.routes), canActivate: [authGuard] },
      { path: "authorize-menu", loadChildren: () => import("./admin/components/authorize-menu/authorize-menu.routes").then(routes => routes.routes), canActivate: [authGuard] },
      { path: "roles", loadChildren: () => import("./admin/components/role/role.routes").then(routes => routes.routes), canActivate: [authGuard] },
      { path: "user", loadChildren: () => import("./admin/components/user/users.routes").then(routes => routes.routes), canActivate: [authGuard] },
  ],canActivate: [authGuard]
  },
    { path : "", component:HomeComponent},
    { path : "baskets", loadChildren: ()=> import("./ui/components/baskets/baskets.routes").then(routes => routes.routes)},
  { path: "products", loadChildren: () => import("./ui/components/products/products.routes").then(routes => routes.routes) },
  { path: "products/:pageNo", loadChildren: () => import("./ui/components/products/products.routes").then(routes => routes.routes) },
  { path: "register", loadChildren: () => import("./ui/components/register/register.routes").then(routes => routes.routes) },
  { path: "login", loadChildren: () => import("./ui/components/login/login.routes").then(routes => routes.routes) },
  { path: "password-reset", loadChildren: () => import("./ui/components/password-reset/password-reset-routes").then(routes => routes.routes) },
  { path: "update-password/:userId/:resetToken", loadChildren: () => import("./ui/components/update-password/update-password-routes").then(routes => routes.routes) },
];
1
