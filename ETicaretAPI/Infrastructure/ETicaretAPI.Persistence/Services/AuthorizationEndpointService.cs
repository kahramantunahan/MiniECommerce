using ETicaretAPI.Application.Abstractions.Services;
using ETicaretAPI.Application.Abstractions.Services.Configurations;
using ETicaretAPI.Application.Repositories;
using ETicaretAPI.Domain.Entities;
using ETicaretAPI.Domain.Entities.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace ETicaretAPI.Persistence.Services
{
    public class AuthorizationEndpointService : IAuthorizationEndpointService
    {
        readonly IApplicationService _applicationService;
        readonly IEndpointReadRepository _endpointReadRepository;
        readonly IEndpointWriteRepository _endpointWriteRepository;
        readonly IMenuReadRepository _menuReadRepository;
        readonly IMenuWriteRepository _menuWriteRepository;
        readonly RoleManager<AppRole> _roleManager;
        public AuthorizationEndpointService(IApplicationService applicationService, IEndpointReadRepository endpointReadRepository, IEndpointWriteRepository endpointWriteRepository, IMenuReadRepository menuReadRepository, IMenuWriteRepository menuWriteRepository, RoleManager<AppRole> roleManager)
        {
            _applicationService = applicationService;
            _endpointReadRepository = endpointReadRepository;
            _endpointWriteRepository = endpointWriteRepository;
            _menuReadRepository = menuReadRepository;
            _menuWriteRepository = menuWriteRepository;
            _roleManager = roleManager;
        }


        #region AssignRoleEndpointAsync
        //Veritabanında gönderilen menü adına sahip bir kayıt olup olmadığını kontrol eder; yoksa oluşturup veritabanına kaydeder.Ardından ilgili menüye ve endpoint koduna sahip endpointi, ilişkili olduğu menü ve rollerle birlikte veritabanından getirir. Eğer endpoint mevcut değilse _applicationService.GetAuthorizeDefinitionEndpoints(type) aracılığıyla ilgili Controller içerisindeki yetkilendirme tanımlarına ulaşır, gönderilen menü ve kodla eşleşen Actionı bulur ve bu bilgilerle yeni bir endpoint oluşturup veritabanına kaydeder.Daha sonra endpointe önceden atanmış olan bütün rolleri temizler. Ardından _roleManager.Roles üzerinden parametre olarak gönderilen rol isimlerine karşılık gelen rolleri veritabanında sorgulayarak getirir ve bu rolleri endpointin Roles koleksiyonuna ekler.
        #endregion
        //public async Task AssignRoleEndpointAsync(string[] roles, string menu, string code, Type type)
        //{
        //    Menu _menu = await _menuReadRepository.GetSingleAsync(m => m.Name == menu);
        //    if (_menu == null)
        //    {
        //        _menu = new()
        //        {
        //            Id = Guid.NewGuid(),
        //            Name = menu
        //        };
        //        await _menuWriteRepository.AddAsync(_menu);
        //        await _menuWriteRepository.SaveAsync();
        //    }

        //    Endpoint? endpoint = await _endpointReadRepository.Table.Include(e => e.Menu).Include(e => e.Roles).FirstOrDefaultAsync(e => e.Code == code && e.Menu.Name == menu);

        //    if (endpoint == null)
        //    {
        //        var action = _applicationService.GetAuthorizeDefinitionEndpoints(type)
        //                .FirstOrDefault(m => m.Name == menu)
        //                ?.Actions.FirstOrDefault(e => e.Code == code);

        //        endpoint = new()
        //        {
        //            Code = action.Code,
        //            ActionType = action.ActionType,
        //            HttpType = action.HttpType,
        //            Definition = action.Definition,
        //            Id = Guid.NewGuid(),
        //            Menu = _menu
        //        };
        //        await _endpointWriteRepository.AddAsync(endpoint);
        //        await _endpointWriteRepository.SaveAsync();
        //    }

        //    foreach (var role in endpoint.Roles)
        //        endpoint.Roles.Remove(role);

        //    var appRoles = await _roleManager.Roles.Where(r => roles.Contains(r.Name)).ToListAsync();

        //    foreach (var role in appRoles)
        //        endpoint.Roles.Add(role);

        //    await _endpointWriteRepository.SaveAsync();
        //}

        public async Task AssignRoleEndpointAsync(string[] roles, string menu, string code, Type type)
        {
            // Menü kontrolü
            Menu _menu = await _menuReadRepository.GetSingleAsync(m => m.Name == menu);

            if (_menu == null)
            {
                _menu = new Menu
                {
                    Id = Guid.NewGuid(),
                    Name = menu
                };

                await _menuWriteRepository.AddAsync(_menu);
                await _menuWriteRepository.SaveAsync();
            }

            // Endpoint kontrolü
            Endpoint? endpoint = await _endpointReadRepository.Table
                .Include(e => e.Menu)
                .Include(e => e.Roles)
                .FirstOrDefaultAsync(e => e.Code == code && e.Menu.Name == menu);

            // Endpoint yoksa oluştur
            if (endpoint == null)
            {
                var action = _applicationService.GetAuthorizeDefinitionEndpoints(type)
                    .FirstOrDefault(m => m.Name == menu)?
                    .Actions.FirstOrDefault(e => e.Code == code);

                if (action == null)
                    throw new Exception($"Yetkilendirme tanımı bulunamadı. Menu: {menu}, Code: {code}");

                endpoint = new Endpoint
                {
                    Id = Guid.NewGuid(),
                    Code = action.Code,
                    ActionType = action.ActionType,
                    HttpType = action.HttpType,
                    Definition = action.Definition,
                    Menu = _menu,
                    Roles = new List<AppRole>()
                };

                await _endpointWriteRepository.AddAsync(endpoint);
                await _endpointWriteRepository.SaveAsync();
            }

            // Roles koleksiyonu kontrolü
            endpoint.Roles ??= new List<AppRole>();

            // Mevcut rolleri temizle
            endpoint.Roles.Clear();

            // İstenen rolleri getir
            var appRoles = await _roleManager.Roles
                .Where(r => roles.Contains(r.Name))
                .ToListAsync();

            // Rolleri endpoint'e ekle
            foreach (var role in appRoles)
                endpoint.Roles.Add(role);

            await _endpointWriteRepository.SaveAsync();
        }

        public async Task<List<string>> GetRolesToEndpointAsync(string code, string menu)
        {
            Endpoint? endpoint = await _endpointReadRepository.Table
                .Include(e => e.Roles)
                .Include(e => e.Menu)
                .FirstOrDefaultAsync(e => e.Code == code && e.Menu.Name == menu);
            if (endpoint != null)
                return endpoint.Roles.Select(r => r.Name).ToList();
            return null;
        }
    }
}
