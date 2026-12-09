import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  currentPageTitle: string = 'Dashboard';
  todayDate: Date = new Date();

  private routeTitles: { [key: string]: string } = {
    '/admin': 'Dashboard',
    '/admin/customers': 'Customers',
    '/admin/products': 'Products',
    '/admin/orders': 'Orders',
    '/admin/authorize-menu': 'Authorize Menu',
    '/admin/roles': 'Roles',
    '/admin/users': 'Users'
  };

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.updateTitle(this.router.url);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateTitle(event.urlAfterRedirects || event.url);
      });
  }

  private updateTitle(url: string): void {
    const cleanUrl = url.split('?')[0];
    this.currentPageTitle = this.routeTitles[cleanUrl] || 'Yönetim Paneli';
  }
}
