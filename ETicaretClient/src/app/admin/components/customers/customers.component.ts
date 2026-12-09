import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BaseComponent } from '../../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';

export interface CustomerItem {
  id: string;
  initials: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  registerDate: string;
  status: 'Aktif' | 'VIP' | 'Pasif';
  avatarTone: 'blue' | 'navy' | 'emerald' | 'indigo';
}

@Component({
  selector: 'app-customers',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss'
})
export class CustomersComponent extends BaseComponent implements OnInit {

  searchTerm: string = '';
  selectedStatus: 'Tümü' | 'Aktif' | 'VIP' | 'Pasif' = 'Tümü';
  selectedCustomer: CustomerItem | null = null;

  customers: CustomerItem[] = [
    {
      id: 'CST-1041',
      initials: 'AY',
      fullName: 'Ahmet Yılmaz',
      email: 'ahmet.yilmaz@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'İstanbul',
      address: 'Bağdat Cad. No: 142 Daire: 8, Kadıköy / İstanbul',
      orderCount: 14,
      totalSpent: 18450,
      lastOrderDate: '08.12.2026',
      registerDate: '14.03.2026',
      status: 'VIP',
      avatarTone: 'navy'
    },
    {
      id: 'CST-1040',
      initials: 'ZK',
      fullName: 'Zeynep Kaya',
      email: 'zeynep.kaya@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'Ankara',
      address: 'Tunalı Cad. No: 88/4, Çankaya / Ankara',
      orderCount: 9,
      totalSpent: 11290,
      lastOrderDate: '08.12.2026',
      registerDate: '22.04.2026',
      status: 'VIP',
      avatarTone: 'blue'
    },
    {
      id: 'CST-1039',
      initials: 'MD',
      fullName: 'Mehmet Demir',
      email: 'mehmet.demir@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'Kocaeli',
      address: 'İstasyon Cad. Yeni Mah. No: 24, Darıca / Kocaeli',
      orderCount: 5,
      totalSpent: 6480,
      lastOrderDate: '07.12.2026',
      registerDate: '10.06.2026',
      status: 'Aktif',
      avatarTone: 'emerald'
    },
    {
      id: 'CST-1038',
      initials: 'EŞ',
      fullName: 'Elif Şahin',
      email: 'elif.sahin@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'İzmir',
      address: 'Alsancak Mah. Kıbrıs Şehitleri Cad. No: 51, Konak / İzmir',
      orderCount: 7,
      totalSpent: 8920,
      lastOrderDate: '06.12.2026',
      registerDate: '19.05.2026',
      status: 'Aktif',
      avatarTone: 'indigo'
    },
    {
      id: 'CST-1037',
      initials: 'CÖ',
      fullName: 'Caner Öztürk',
      email: 'caner.ozturk@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'Bursa',
      address: 'Fatih Sultan Mehmet Bulvarı No: 63, Nilüfer / Bursa',
      orderCount: 3,
      totalSpent: 3150,
      lastOrderDate: '04.12.2026',
      registerDate: '02.08.2026',
      status: 'Aktif',
      avatarTone: 'blue'
    },
    {
      id: 'CST-1036',
      initials: 'SA',
      fullName: 'Selin Arslan',
      email: 'selin.arslan@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'Antalya',
      address: 'Lara Turizm Yolu No: 19, Muratpaşa / Antalya',
      orderCount: 11,
      totalSpent: 15640,
      lastOrderDate: '02.12.2026',
      registerDate: '11.02.2026',
      status: 'VIP',
      avatarTone: 'navy'
    },
    {
      id: 'CST-1035',
      initials: 'BK',
      fullName: 'Burak Korkmaz',
      email: 'burak.korkmaz@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'Eskişehir',
      address: 'İsmet İnönü-1 Cad. No: 74, Tepebaşı / Eskişehir',
      orderCount: 1,
      totalSpent: 980,
      lastOrderDate: '15.09.2026',
      registerDate: '15.09.2026',
      status: 'Pasif',
      avatarTone: 'emerald'
    },
    {
      id: 'CST-1034',
      initials: 'DY',
      fullName: 'Deniz Yıldırım',
      email: 'deniz.yildirim@example.com',
      phone: '+90 (500) 500 50 50',
      city: 'İstanbul',
      address: 'Barbaros Bulvarı No: 102 Daire: 11, Beşiktaş / İstanbul',
      orderCount: 6,
      totalSpent: 7420,
      lastOrderDate: '05.12.2026',
      registerDate: '28.07.2026',
      status: 'Aktif',
      avatarTone: 'indigo'
    }
  ];

  constructor(spinner: NgxSpinnerService) {
    super(spinner);
  }

  ngOnInit(): void { }

  get filteredCustomers(): CustomerItem[] {
    return this.customers.filter(customer => {
      const matchesStatus =
        this.selectedStatus === 'Tümü' || customer.status === this.selectedStatus;

      const query = this.searchTerm.trim().toLowerCase();
      const matchesQuery =
        !query ||
        customer.fullName.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.city.toLowerCase().includes(query) ||
        customer.id.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }

  setStatusFilter(status: 'Tümü' | 'Aktif' | 'VIP' | 'Pasif'): void {
    this.selectedStatus = status;
  }

  openCustomerDetail(customer: CustomerItem): void {
    this.selectedCustomer = customer;
  }

  closeCustomerDetail(): void {
    this.selectedCustomer = null;
  }
}
