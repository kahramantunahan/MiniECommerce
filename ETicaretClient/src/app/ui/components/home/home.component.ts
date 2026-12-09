import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface HeroSlide {
  badge: string;
  title: string;
  highlight: string;
  description: string;
  image: string;
  floatingTitle: string;
  floatingSubtitle: string;
  floatingTag: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
}

interface CategoryCard {
  title: string;
  subtitle: string;
  countText: string;
  image: string;
}

interface ShowcaseItem {
  tag: string;
  group: 'bestseller' | 'new' | 'deal';
  title: string;
  subtitle: string;
  price: string;
  oldPrice?: string;
  badgeText?: string;
  rating: string;
  image: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {

  activeSlide = 0;
  selectedFilter: 'all' | 'bestseller' | 'new' | 'deal' = 'all';
  private slideInterval: any;

  slides: HeroSlide[] = [
    {
      badge: 'Yeni Sezon Teknoloji Koleksiyonu',
      title: 'Yeni Nesil Ses ve',
      highlight: 'Akıllı Yaşam Deneyimi',
      description: 'Yüksek çözünürlüklü ses sistemleri, akıllı giyilebilir teknolojiler ve modern çalışma ekipmanlarını Mini E-Ticaret güvencesiyle keşfedin.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      floatingTag: 'Haftanın Yıldızı',
      floatingTitle: 'Studio Pro ANC Kablosuz',
      floatingSubtitle: '4.9 ★ (1.240 Değerlendirme) • Ücretsiz Kargo',
      primaryBtnText: 'Ürünleri Keşfet',
      primaryBtnLink: '/products',
      secondaryBtnText: 'Hemen Kayıt Ol',
      secondaryBtnLink: '/register'
    },
    {
      badge: 'Sınırlı Süreli Vitrin Fırsatı',
      title: 'Zamanı ve Performansı',
      highlight: 'Bileğinizde Yönetin',
      description: 'AMOLED ekranlı, uzun pil ömürlü ve suya dayanıklı yeni nesil akıllı saat serisinde seçili modellerde avantajlı fiyatlar sizi bekliyor.',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      floatingTag: '%25 İndirim',
      floatingTitle: 'Chrono X Series Akıllı Saat',
      floatingSubtitle: '14 Gün Pil Ömrü • Safir Cam Koruma',
      primaryBtnText: 'Koleksiyonu Gör',
      primaryBtnLink: '/products',
      secondaryBtnText: 'Giriş Yap',
      secondaryBtnLink: '/login'
    },
    {
      badge: 'Profesyonel Çalışma Alanları',
      title: 'Üretkenliğinizi Artıran',
      highlight: 'Modern Ofis Ekipmanları',
      description: 'Ergonomik klavyeler, yüksek performanslı dizüstü bilgisayarlar ve minimalist masaüstü aksesuarlarıyla çalışma düzeninizi yenileyin.',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=80',
      floatingTag: 'Aynı Gün Kargo',
      floatingTitle: 'UltraBook Pro 16" Workstation',
      floatingSubtitle: '24 Ay Resmi Garanti • Hızlı Teslimat',
      primaryBtnText: 'Tüm Ürünlere Git',
      primaryBtnLink: '/products',
      secondaryBtnText: 'Ücretsiz Üye Ol',
      secondaryBtnLink: '/register'
    }
  ];

  categories: CategoryCard[] = [
    {
      title: 'Ses & Kulaklık',
      subtitle: 'Kablosuz & Stüdyo Serisi',
      countText: '45+ Ürün',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Akıllı Saatler',
      subtitle: 'Spor & Klasik Modeller',
      countText: '32+ Ürün',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Bilgisayar & Ofis',
      subtitle: 'Laptop & Mekanik Klavye',
      countText: '60+ Ürün',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Günlük & Yaşam',
      subtitle: 'Çanta, Kamera & Aksesuar',
      countText: '28+ Ürün',
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=700&q=80'
    }
  ];

  showcaseItems: ShowcaseItem[] = [
    {
      tag: 'SES SİSTEMLERİ',
      group: 'bestseller',
      title: 'Acoustic Pro Kablosuz Kulaklık',
      subtitle: 'Aktif gürültü engelleme ve 40 saat kesintisiz batarya.',
      price: '2.450₺',
      oldPrice: '2.990₺',
      badgeText: 'Çok Satan',
      rating: '4.9',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'GİYİLEBİLİR TEKNOLOJİ',
      group: 'deal',
      title: 'Minimalist Akıllı Saat S2',
      subtitle: 'Alüminyum kasa, nabız takibi ve suya dayanıklı tasarım.',
      price: '1.890₺',
      oldPrice: '2.350₺',
      badgeText: '%20 İndirim',
      rating: '4.8',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'BİLGİSAYAR & OFİS',
      group: 'new',
      title: 'UltraSlim 15.6" Dizüstü Bilgisayar',
      subtitle: 'Hafif metal gövde, yüksek çözünürlüklü IPS ekran.',
      price: '18.750₺',
      badgeText: 'Yeni Ürün',
      rating: '4.9',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'FOTOĞRAF & KAMERA',
      group: 'bestseller',
      title: 'Retro Instant Şipşak Kamera',
      subtitle: 'Otomatik pozlama ve yüksek netlikte anında baskı.',
      price: '3.120₺',
      oldPrice: '3.600₺',
      badgeText: 'Popüler',
      rating: '4.7',
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'ÇEVRE BİRİMLERİ',
      group: 'new',
      title: 'RGB Mekanik Oyuncu & Ofis Klavyesi',
      subtitle: 'Sessiz red switch tuş yapısı ve ergonomik bilek desteği.',
      price: '1.490₺',
      badgeText: 'Yeni',
      rating: '4.8',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'MOBİL SES',
      group: 'deal',
      title: 'AirPods Pro Nesil TWS Kulaklık',
      subtitle: 'Kablosuz şarj kutusu ve kristal netliğinde mikrofon.',
      price: '1.650₺',
      oldPrice: '2.100₺',
      badgeText: 'Fırsat',
      rating: '4.8',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'SPOR & YAŞAM',
      group: 'bestseller',
      title: 'AirRunner Hafif Koşu Ayakkabısı',
      subtitle: 'Nefes alan örgü yüzey ve darbe emici esnek taban.',
      price: '2.190₺',
      oldPrice: '2.650₺',
      badgeText: 'Çok Satan',
      rating: '4.9',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80'
    },
    {
      tag: 'SEYAHAT & ÇANTA',
      group: 'deal',
      title: 'Su Geçirmez 16" Laptop Sırt Çantası',
      subtitle: 'Darbe korumalı bilgisayar bölmesi ve USB şarj çıkışı.',
      price: '980₺',
      oldPrice: '1.290₺',
      badgeText: '%24 İndirim',
      rating: '4.7',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
    }
  ];

  ngOnInit(): void {
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.pauseSlider();
  }

  get filteredShowcaseItems(): ShowcaseItem[] {
    if (this.selectedFilter === 'all') {
      return this.showcaseItems;
    }
    return this.showcaseItems.filter(item => item.group === this.selectedFilter);
  }

  setFilter(filter: 'all' | 'bestseller' | 'new' | 'deal'): void {
    this.selectedFilter = filter;
  }

  startAutoSlide(): void {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 5500);
  }

  pauseSlider(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  resumeSlider(): void {
    this.pauseSlider();
    this.startAutoSlide();
  }

  nextSlide(): void {
    this.activeSlide = (this.activeSlide + 1) % this.slides.length;
  }

  prevSlide(): void {
    this.activeSlide = (this.activeSlide - 1 + this.slides.length) % this.slides.length;
  }

  goToSlide(index: number): void {
    this.activeSlide = index;
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23e2e8f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="20" font-weight="600">Mini E-Ticaret Vitrini</text></svg>';
  }
}
