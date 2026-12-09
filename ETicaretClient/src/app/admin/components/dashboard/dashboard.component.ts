import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BaseComponent } from '../../../base/base.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { SignalRService } from '../../../services/common/signalr.service';
import { ReceiveFunctions } from '../../../constants/receive-functions';
import { HubUrls } from '../../../constants/hub-urls';
import { AlertifyService, MessageType, Position } from '../../../services/admin/alertify.service';

interface KpiCard {
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  subText: string;
  iconType: 'revenue' | 'orders' | 'customers' | 'products';
}

interface ChartBar {
  label: string;
  revenue: number;
  orders: number;
  heightPercent: number;
}

interface RecentOrder {
  orderCode: string;
  customerName: string;
  date: string;
  total: string;
  status: 'Tamamlandı' | 'Hazırlanıyor' | 'Kargoda';
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent extends BaseComponent implements OnInit {

  selectedPeriod: 'monthly' | 'weekly' = 'monthly';

  kpiCards: KpiCard[] = [
    {
      title: 'Toplam Gelir',
      value: '₺148.650',
      trend: '+14.2%',
      isPositive: true,
      subText: 'Geçen aya göre artış',
      iconType: 'revenue'
    },
    {
      title: 'Toplam Sipariş',
      value: '342',
      trend: '+8.5%',
      isPositive: true,
      subText: '18 sipariş onay bekliyor',
      iconType: 'orders'
    },
    {
      title: 'Kayıtlı Müşteri',
      value: '1.284',
      trend: '+12.0%',
      isPositive: true,
      subText: 'Bu ay +64 yeni üye',
      iconType: 'customers'
    },
    {
      title: 'Katalog Ürün Sayısı',
      value: '101',
      trend: 'Aktif',
      isPositive: true,
      subText: '96 ürün stokta mevcut',
      iconType: 'products'
    }
  ];

  monthlyChartData: ChartBar[] = [
    { label: 'Tem', revenue: 18400, orders: 42, heightPercent: 52 },
    { label: 'Ağu', revenue: 21900, orders: 51, heightPercent: 63 },
    { label: 'Eyl', revenue: 19800, orders: 47, heightPercent: 57 },
    { label: 'Eki', revenue: 26500, orders: 64, heightPercent: 76 },
    { label: 'Kas', revenue: 31200, orders: 76, heightPercent: 90 },
    { label: 'Ara', revenue: 34850, orders: 84, heightPercent: 100 }
  ];

  weeklyChartData: ChartBar[] = [
    { label: 'Pzt', revenue: 4200, orders: 11, heightPercent: 58 },
    { label: 'Sal', revenue: 5600, orders: 14, heightPercent: 76 },
    { label: 'Çar', revenue: 4900, orders: 12, heightPercent: 66 },
    { label: 'Per', revenue: 6800, orders: 17, heightPercent: 92 },
    { label: 'Cum', revenue: 7450, orders: 19, heightPercent: 100 },
    { label: 'Cmt', revenue: 6100, orders: 15, heightPercent: 82 }
  ];

  recentOrders: RecentOrder[] = [
    {
      orderCode: '#ORD-2084',
      customerName: 'Ahmet Yılmaz',
      date: '08.12.2026 19:42',
      total: '1.450,00 ₺',
      status: 'Tamamlandı'
    },
    {
      orderCode: '#ORD-2083',
      customerName: 'Zeynep Kaya',
      date: '08.12.2026 18:15',
      total: '890,00 ₺',
      status: 'Kargoda'
    },
    {
      orderCode: '#ORD-2082',
      customerName: 'Mehmet Demir',
      date: '08.12.2026 16:30',
      total: '2.340,00 ₺',
      status: 'Hazırlanıyor'
    },
    {
      orderCode: '#ORD-2081',
      customerName: 'Elif Şahin',
      date: '08.12.2026 14:10',
      total: '620,00 ₺',
      status: 'Tamamlandı'
    },
    {
      orderCode: '#ORD-2080',
      customerName: 'Caner Öztürk',
      date: '08.12.2026 11:50',
      total: '1.180,00 ₺',
      status: 'Tamamlandı'
    }
  ];

  constructor(
    spinner: NgxSpinnerService,
    private signalRService: SignalRService,
    private alertify: AlertifyService
  ) {
    super(spinner);
  }

  ngOnInit(): void {
    this.signalRService.on(HubUrls.ProductHub, ReceiveFunctions.ProductAddedMessageReceiveFunction, message => {
      this.alertify.message(message, {
        messageType: MessageType.Notify,
        position: Position.TopRight,
        dismissOthers: false
      });
    });

    this.signalRService.on(HubUrls.OrderHub, ReceiveFunctions.OrderAddedMessageReceiveFunction, message => {
      this.alertify.message(message, {
        messageType: MessageType.Notify,
        position: Position.TopRight,
        dismissOthers: false
      });
    });
  }

  get activeChartData(): ChartBar[] {
    return this.selectedPeriod === 'monthly' ? this.monthlyChartData : this.weeklyChartData;
  }

  setPeriod(period: 'monthly' | 'weekly'): void {
    this.selectedPeriod = period;
  }
}
