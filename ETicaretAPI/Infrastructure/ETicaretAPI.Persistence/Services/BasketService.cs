using ETicaretAPI.Application.Abstractions.Services;
using ETicaretAPI.Application.Repositories;
using ETicaretAPI.Application.Repositories.OrderRepository;
using ETicaretAPI.Application.ViewModels.Baskets;
using ETicaretAPI.Domain.Entities;
using ETicaretAPI.Domain.Entities.Identity;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ETicaretAPI.Persistence.Services
{
    public class BasketService : IBasketService
    {
        readonly IHttpContextAccessor _httpContextAccessor;
        readonly UserManager<AppUser> _userManager;
        readonly IBasketWriteRepository _basketWriteRepository;
        readonly IBasketReadRepository _basketReadRepository;
        readonly IBasketItemWriteRepository _basketItemWriteRepository;
        readonly IBasketItemReadRepository _basketItemReadRepository;

        public BasketService(
            IHttpContextAccessor httpContextAccessor,
            UserManager<AppUser> userManager,
            IBasketWriteRepository basketWriteRepository,
            IBasketReadRepository basketReadRepository,
            IBasketItemWriteRepository basketItemWriteRepository,
            IBasketItemReadRepository basketItemReadRepository)
        {
            _httpContextAccessor = httpContextAccessor;
            _userManager = userManager;
            _basketWriteRepository = basketWriteRepository;
            _basketReadRepository = basketReadRepository;
            _basketItemWriteRepository = basketItemWriteRepository;
            _basketItemReadRepository = basketItemReadRepository;
        }

        /// <summary>
        /// Mevcut oturum açmış kullanıcının aktif (siparişe dönüşmemiş) sepetini getirir.
        /// Aktif sepet yoksa veritabanına yeni bir sepet kaydeder ve ID'si oluşmuş şekilde döndürür.
        /// </summary>
        private async Task<Basket?> ContextUser()
        {
            var userName = _httpContextAccessor.HttpContext?.User?.Identity?.Name;
            if (!string.IsNullOrEmpty(userName))
            {
                AppUser? appUser = await _userManager.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u => u.UserName == userName);

                if (appUser == null)
                    throw new Exception("Kullanıcı bulunamadı.");

                // Siparişe dönüşmemiş (Order == null) aktif sepeti çekiyoruz
                Basket? activeBasket = await _basketReadRepository.Table
                    .Include(b => b.Order)
                    .FirstOrDefaultAsync(b => b.UserId == appUser.Id && b.Order == null);

                if (activeBasket != null)
                    return activeBasket;

                // Aktif sepet yoksa yeni bir sepet oluşturup veritabanına kaydediyoruz
                Basket newBasket = new()
                {
                    Id = Guid.NewGuid(),
                    UserId = appUser.Id
                };

                await _basketWriteRepository.AddAsync(newBasket);
                await _basketWriteRepository.SaveAsync();

                return newBasket;
            }

            throw new Exception("Oturum açmış kullanıcı bulunamadı.");
        }

        public async Task AddItemToBasketAsync(VM_Create_BasketItem basketItem)
        {
            try
            {
                Basket? basket = await ContextUser();
                if (basket != null)
                {
                    Guid targetProductId = Guid.Parse(basketItem.ProductId);

                    BasketItem _basketItem = await _basketItemReadRepository.GetSingleAsync(bi =>
                        bi.BasketId == basket.Id && bi.ProductId == targetProductId);

                    if (_basketItem != null)
                    {
                        _basketItem.Quantity += basketItem.Quantity;
                    }
                    else
                    {
                        await _basketItemWriteRepository.AddAsync(new()
                        {
                            Id = Guid.NewGuid(),
                            BasketId = basket.Id,
                            ProductId = targetProductId,
                            Quantity = basketItem.Quantity
                        });
                    }

                    await _basketItemWriteRepository.SaveAsync();
                }
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public async Task<List<BasketItem>> GetBasketItemsAsync()
        {
            Basket? basket = await ContextUser();
            Basket? result = await _basketReadRepository.Table
                 .Include(b => b.BasketItems)
                 .ThenInclude(bi => bi.Product)
                 .FirstOrDefaultAsync(b => b.Id == basket.Id);

            return result?.BasketItems?.ToList() ?? new List<BasketItem>();
        }

        public async Task RemoveBasketItemAsync(string basketItemId)
        {
            BasketItem? basketItem = await _basketItemReadRepository.GetByIdAsync(basketItemId);
            if (basketItem != null)
            {
                _basketItemWriteRepository.Remove(basketItem);
                await _basketItemWriteRepository.SaveAsync();
            }
        }

        public async Task UpdateQuantityAsync(VM_Update_BasketItem basketItem)
        {
            BasketItem? _basketItem = await _basketItemReadRepository.GetByIdAsync(basketItem.BasketItemId);
            if (_basketItem != null)
            {
                _basketItem.Quantity = basketItem.Quantity;
                await _basketItemWriteRepository.SaveAsync();
            }
        }

        public Basket? GetUserActiveBasket
        {
            get
            {
                Basket? basket = ContextUser().Result;
                return basket;
            }
        }
            
        
    }
}