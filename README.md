# 🛒 Mini E-Ticaret Uygulaması (ASP.NET Core 6 & Angular)

Bu proje, kurumsal yazılım mimarisi prensipleri, SOLID kuralları ve Clean Code standartları gözetilerek geliştirilmiş uçtan uca bir Full-Stack E-Ticaret platformudur. Backend tarafında **ASP.NET Core 6 Web API** ve **Onion Architecture**; frontend tarafında ise **Angular** (Standalone Component mimarisi) kullanılarak modüler, genişletilebilir ve yüksek performanslı bir sistem inşa edilmiştir.

---

## 🏗️ Sistem Mimarisi ve Tasarım Desenleri

Proje, bağımlılıkların yönetimini merkeze alan ve katmanlar arası Loose Coupling sağlayan **Onion Architecture** üzerine kurgulanmıştır:

### 1. Backend Katmanları (`ETicaretAPI`)
- **Core (`ETicaretAPI.Domain` & `ETicaretAPI.Application`):**
  - **Domain:** Veritabanı varlıkları (Entities), ortak temel sınıflar ve domain modelleri yer alır. Dış katmanlara hiçbir bağımlılığı yoktur.
  - **Application:** İş kuralları, soyutlamalar (Repository ve Service arayüzleri), DTO'lar, **CQRS** (`Commands` / `Queries`) yapıları ve **FluentValidation** doğrulama kuralları bu katmanda bulunur.
- **Infrastructure (`ETicaretAPI.Infrastructure` & `ETicaretAPI.Persistence`):**
  - **Persistence:** **Entity Framework Core** `DbContext`, PostgreSQL yapılandırmaları, Migration dosyaları ve somut **Generic Repository** implementasyonlarını barındırır. `SaveChangesAsync` Interceptor mekanizması ile `CreatedDate` ve `UpdatedDate` alanları merkezi olarak yönetilir.
  - **Infrastructure:** Dosya depolama soyutlamaları (**LocalStorage** & **Azure Blob Storage** entegrasyonu), JWT token üretimi, SMTP mail servisleri ve QR kod oluşturma gibi altyapı servislerini içerir.
- **Presentation (`ETicaretAPI.API` & `ETicaretAPI.SignalR`):**
  - **API:** RESTful endpoint'ler, Custom Action Filter'lar (`ValidationFilter`, `RolePermissionFilter`), Global Exception Handling middleware'i ve Swagger dokümantasyonunu barındırır.
  - **SignalR:** Gerçek zamanlı bildirim ve canlı veri akışı için Hub altyapısını (`ProductHub`, `OrderHub`) yönetir.

### 2. Frontend Mimarisi (`ETicaretClient`)
- **UI & Admin Modüler Yapısı:** Kullanıcı arayüzü (Vitrin, Sepet, Sipariş, Profil) ve Yönetim Paneli (Ürün, Sipariş, Kullanıcı ve Rol Yönetimi) bağımsız layout ve routing yapılarıyla ayrıştırılmıştır.
- **Merkezi HTTP & Interceptor Yönetimi:** Özel `HttpClientService` soyutlaması, giden isteklere otomatik JWT ekleyen `authInterceptor` ve sunucu hatalarını merkezi yakalayan `HttpErrorHandlerInterceptor` kullanılmıştır.
- **Dynamic Component Loading:** Diyalog pencereleri ve dinamik bileşenler çalışma zamanında ihtiyaç duyulduğunda belleğe yüklenerek performans optimize edilmiştir.

---

## 🚀 Öne Çıkan Özellikler

- **Kimlik Doğrulama ve Güvenlik:**
  - ASP.NET Core Identity altyapısı ile kayıt, giriş ve şifre sıfırlama (SMTP Mail entegrasyonlu) akışları.
  - **JSON Web Token** ve **Refresh Token** mekanizması ile kesintisiz oturum yönetimi.
  - **Google Auth** ile tek tıkla sosyal giriş desteği.
  - Route Guard'lar ile frontend seviyesinde yetkisiz erişim engellemesi.
- **Dinamik Rol ve Endpoint Bazlı Yetkilendirme (RBAC):**
  - Uygulamadaki tüm API endpoint'lerinin reflection ile taranarak veritabanındaki rollerle dinamik olarak eşleştirilmesi.
  - `RolePermissionFilter` aracılığıyla her istekte kullanıcının ilgili endpoint'e erişim yetkisinin otomatik doğrulanması.
- **Gelişmiş Ürün, Medya ve QR Kod Yönetimi:**
  - **Table Per Hierarchy (TPH)** yaklaşımı ile dosya kayıtlarının polimorfik veritabanı yönetimi ve SEO uyumlu dosya isimlendirme.
  - Değiştirilebilir Storage mimarisi (Local Storage / Azure Blob Storage) ve ürün vitrin görseli seçimi.
  - Her ürün için dinamik **QR Kod üretimi** ve uygulama üzerinden QR kod okutularak anlık stok güncelleme işlemleri.
- **Alışveriş Sepeti, Sipariş ve Gerçek Zamanlı Bildirimler:**
  - Aktif sepet yönetimi, sipariş oluşturma, sipariş detay takibi ve sipariş tamamlandığında müşteriye otomatik bilgilendirme maili gönderimi.
  - **SignalR** entegrasyonu ile yeni ürün eklendiğinde veya sipariş oluşturulduğunda yönetim paneline anlık canlı bildirim düşmesi.
- **Loglama ve Performans Optimizasyonu:**
  - **Serilog** ile Console, File ve PostgreSQL veritabanına yapılandırılmış loglama; **Seq** üzerinden görsel log takibi.
  - EF Core `AsNoTracking` optimizasyonları ve sayfalama (Pagination) altyapısı.

---

## 🛠️ Kullanılan Teknolojiler

| Katman / Alan | Teknolojiler ve Kütüphaneler |
| :--- | :--- |
| **Backend** | ASP.NET Core 6 Web API, C#, Onion Architecture, CQRS, MediatR |
| **Veritabanı & ORM** | PostgreSQL, Entity Framework Core (Code First), Generic Repository Pattern |
| **Frontend** | Angular, TypeScript, Angular Material, Bootstrap, Ngx-Spinner, Toastr, AlertifyJS |
| **Kimlik & Güvenlik** | ASP.NET Core Identity, JWT, Refresh Token, Google OAuth2, Role-Based Access Control |
| **Gerçek Zamanlı İletişim** | SignalR |
| **Doğrulama & Loglama** | FluentValidation, Serilog, Seq |
| **Depolama & Diğer** | Azure Blob Storage, Local Storage, QRCoder, SMTP Mail |

---

## 📸 Uygulama Ekran Görüntüleri

### Veri Tabanı Diyagramı
<p align="center">
  <img width="95%" alt="DatabaseDiagram" src="https://github.com/user-attachments/assets/07836689-a85d-4aea-bed2-4abcd0b8d3cd" />
</p>

---

### Kimlik Doğrulama ve Hesap Yönetimi Ekranları

| Kayıt Ol | Kullanıcı Girişi |
| :---: | :---: |
| <img width="100%" alt="Register" src="https://github.com/user-attachments/assets/9649be39-4105-48a7-a293-eea87b11246b" /> | <img width="100%" alt="Login" src="https://github.com/user-attachments/assets/cb0b8a46-6f05-45cd-8a04-46dbe3baf3ac" /> |

| Google Auth ile Giriş | Şifre Sıfırlama Talebi |
| :---: | :---: |
| <img width="100%" alt="Google Login" src="https://github.com/user-attachments/assets/9743f547-6f28-47d4-a36d-560473065190" /> | <img width="100%" alt="ResetPassword" src="https://github.com/user-attachments/assets/a39c4105-7c76-415d-98b6-71c7296ac508" /> |

| Şifre Sıfırlama E-Postası | Yeni Şifre Belirleme |
| :---: | :---: |
| <img width="100%" alt="ResetPasswordMail" src="https://github.com/user-attachments/assets/988fe466-beaa-4786-9b3d-87baffbcab63" /> | <img width="100%" alt="NewPassword" src="https://github.com/user-attachments/assets/425de090-2aae-4c97-81b9-1f3ff3eb5e95" /> |

---

### Kullanıcı Arayüzü – Ürün Vitrini ve Sepet Yönetimi

| Ana Sayfa | Ürünler Listesi |
| :---: | :---: |
| <img width="100%" alt="HomePage" src="https://github.com/user-attachments/assets/0f43af64-65c9-46bc-9bc4-3ddcfc46ab9c" /> | <img width="100%" alt="Products" src="https://github.com/user-attachments/assets/0a81beb2-2d15-46f8-b173-34043d058d8a" /> |

| Sepete Ürün Ekleme | Alışveriş Sepeti |
| :---: | :---: |
| <img width="100%" alt="AddBasket" src="https://github.com/user-attachments/assets/29921916-00eb-4c53-a91f-a32b068bb9c0" /> | <img width="100%" alt="Baskets" src="https://github.com/user-attachments/assets/ccdebc5c-4bcb-42df-96ac-53a40bbbde8b" /> |

| Sepetten Ürün Çıkarma | Siparişi Tamamlama |
| :---: | :---: |
| <img width="100%" alt="RemoveProductBasket" src="https://github.com/user-attachments/assets/49476e3f-a865-4c6a-a8f4-aed0fe02c9a8" /> | <img width="100%" alt="AcceptOrder" src="https://github.com/user-attachments/assets/09b50515-5738-4e7d-a632-802b0d3aa806" /> |

<p align="center">
  <b>Sipariş Onay Bildirimi</b><br><br>
  <img width="85%" alt="ConfirmationMessage" src="https://github.com/user-attachments/assets/068a4a16-af30-4956-b042-486a789e5995" />
</p>

---

### Yönetim Paneli - Kontrol Paneli

| Yönetim Paneli Genel Görünüm | Canlı Bildirimler & İstatistikler |
| :---: | :---: |
| <img width="100%" alt="AdminDahboard1" src="https://github.com/user-attachments/assets/ccd51a27-e0dc-402e-8614-419ea5b7cf18" /> | <img width="100%" alt="AdminDahboard2" src="https://github.com/user-attachments/assets/381a864c-4398-46e0-b83e-52c6f316788a" /> |

---

### Yönetim Paneli - Müşteriler

| Müşteri Listesi (Sayfa 1) | Müşteri Listesi (Sayfa 2) |
| :---: | :---: |
| <img width="100%" alt="AdminCustomer1" src="https://github.com/user-attachments/assets/9c8ed8c6-3b45-49d5-bd6a-cf442b0e321c" /> | <img width="100%" alt="AdminCustomer2" src="https://github.com/user-attachments/assets/33220596-9122-44f9-85e1-428c6f862c32" /> |

<p align="center">
  <b>Müşteri Detay Ekranı</b><br><br>
  <img width="85%" alt="AdminCustomerDetail" src="https://github.com/user-attachments/assets/bfc48149-f35b-41b1-a955-fffe85cf9e1f" />
</p>

---

### Yönetim Paneli - Ürünler

| Ürün Yönetimi Listesi | Ürün Görseli Seçimi |
| :---: | :---: |
| <img width="100%" alt="AdminProduct" src="https://github.com/user-attachments/assets/a4be337f-c683-4838-b4a4-6ed7a616c9ad" /> | <img width="100%" alt="AdminProductSelectPic" src="https://github.com/user-attachments/assets/d6243dab-0c6e-4edd-932e-54d3486a194a" /> |

| Ürün Görseli Yükleme | Ürün Görsel Galerisi & Vitrin Seçimi |
| :---: | :---: |
| <img width="100%" alt="AdminProductAddImage" src="https://github.com/user-attachments/assets/8535a665-a6a6-4b8a-92ae-146db1031969" /> | <img width="100%" alt="AdminProductİmageList" src="https://github.com/user-attachments/assets/856e7afe-448c-4428-9b84-d1f3f1ff047c" /> |

| Ürün QR Kod Oluşturma | QR Kod ile Stok Güncelleme |
| :---: | :---: |
| <img width="100%" alt="AdminProductQrCode" src="https://github.com/user-attachments/assets/1e438bff-25c1-4dea-9b75-9f3ddd990bc6" /> | <img width="100%" alt="AdminProductQrCodeStock" src="https://github.com/user-attachments/assets/b2682777-48ff-4d6c-885a-6a7be28505ea" /> |

<p align="center">
  <b>Ürün Silme Onay Diyaloğu</b><br><br>
  <img width="85%" alt="AdminProductDelete" src="https://github.com/user-attachments/assets/8231e826-de6f-405b-a6e5-a9a515fdbf89" />
</p>

---

### Yönetim Paneli - Siparişler

| Sipariş Listesi | Sipariş Detayları ve Tamamlama |
| :---: | :---: |
| <img width="100%" alt="AdminOrders" src="https://github.com/user-attachments/assets/cdf15f4a-de15-44e4-96c9-0681ebbe02bc" /> | <img width="100%" alt="AdminOrderDetail" src="https://github.com/user-attachments/assets/a46a8e3a-e80f-483d-8158-e93b0e653c67" /> |

---

### Yönetim Paneli - Yetkilendirme & Kullanıcılar

| Endpoint Bazlı Yetkilendirme Menüsü | Endpoint Rol Eşleştirme Diyaloğu |
| :---: | :---: |
| <img width="100%" alt="AdminAuthorizationMenu" src="https://github.com/user-attachments/assets/9f70605a-0517-42ac-9400-300e47e81931" /> | <img width="100%" alt="AdminAuthorizationMenu2" src="https://github.com/user-attachments/assets/604d7180-10eb-40fb-b1c7-bda3f6d379fb" /> |

| Rol Yönetimi Sayfası | Kullanıcı Listesi |
| :---: | :---: |
| <img width="100%" alt="AdminRoles" src="https://github.com/user-attachments/assets/6a8aae86-b0b6-43bc-8323-f448889f93d5" /> | <img width="100%" alt="AdminUsers" src="https://github.com/user-attachments/assets/122efa14-69af-4878-aa74-9cd036ad9fd6" /> |

| Kullanıcıya Rol Atama (1) | Kullanıcıya Rol Atama (2) |
| :---: | :---: |
| <img width="100%" alt="AdminUsersAssignRole" src="https://github.com/user-attachments/assets/4dbf4019-c3d7-475e-98c7-d1a2219dfe28" /> | <img width="100%" alt="AdminUsersAssignRole2" src="https://github.com/user-attachments/assets/4bbf1da9-c2fe-4735-90cd-c863a20429bb" /> |

---

### Sistem İzleme & Altyapı Servisleri (Docker & Seq)

| Docker Konteyner Yönetimi | Seq Merkezi Log İzleme |
| :---: | :---: |
| <img width="100%" alt="Docker" src="https://github.com/user-attachments/assets/d58cb252-867b-4de3-9053-21fe638532dd" /> | <img width="100%" alt="SeqLog" src="https://github.com/user-attachments/assets/f0b1fb45-bf47-4b25-bda4-1954c0b9e0a9" /> |

---

## 🎓 Eğitim ve Kaynak
Bu proje, Gençay Yıldız tarafından hazırlanan **Asp.NET Core 6 + Angular | Mini E-Ticaret Uygulama Serisi** eğitim serisi temel alınarak ASP.NET Core ekosistemindeki kurumsal mimari yaklaşımları uygulamalı olarak deneyimlemek amacıyla geliştirilmiştir.
