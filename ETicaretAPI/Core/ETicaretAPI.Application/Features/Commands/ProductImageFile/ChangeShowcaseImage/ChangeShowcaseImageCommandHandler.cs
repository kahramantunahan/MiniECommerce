using ETicaretAPI.Application.Repositories.ProductImageFile;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ETicaretAPI.Application.Features.Commands.ProductImageFile.ChangeShowcaseImage
{
    public class ChangeShowcaseImageCommandHandler : MediatR.IRequestHandler<ChangeShowcaseImageCommandRequest, ChangeShowcaseImageCommandResponse>
    {
        readonly IProductImageFileWriteRepository _productImageFileWriteRepository;
        public ChangeShowcaseImageCommandHandler(IProductImageFileWriteRepository productImageFileWriteRepository)
        {
            _productImageFileWriteRepository = productImageFileWriteRepository;
        }

        public async Task<ChangeShowcaseImageCommandResponse> Handle(ChangeShowcaseImageCommandRequest request, CancellationToken cancellationToken)
        {
            //ProductImageFile ile Product arasındaki Many-to-Many ilişkiyi LINQ SelectMany kullanarak düzleştiriyoruz(flatten).
            //İç içe liste yapısını kaldırıp (Resim, Ürün) çiftlerinden oluşan tek bir liste elde etmek için.
            //Bu sayede SQL tarafında INNER JOIN oluşur ve filtrelemeleri doğrudan yapabiliriz.
            var query = _productImageFileWriteRepository.Table
                     .Include(p => p.Products)
                     .SelectMany(p => p.Products, (pif, p) => new
                     {
                         pif,
                         p
                     });

            //İlgili ürüne ait hali hazırda kapak fotoğrafı yapılmış olan kaydı buluyoruz.
            var data = await query.FirstOrDefaultAsync(p => p.p.Id == Guid.Parse(request.ProductId) && p.pif.Showcase);

            //Eski kapak fotoğrafının durumunu false yapıyoruz.
            //(Eğer ürünün daha önce seçilmiş bir kapak fotoğrafı yoksa data null gelir ve burası atlanır).
            if (data != null)
                data.pif.Showcase = false;

            //İstekte yeni kapak fotoğrafı yapılmak istenen resmin kaydını veritabanından çekiyoruz.
            var image = await query.FirstOrDefaultAsync(p => p.pif.Id == Guid.Parse(request.ImageId));

            //Yeni resim bulunduysa Showcase değerini true yaparak bu resmi yeni kapak fotoğrafı olarak işaretliyoruz.
            if (image != null)
                image.pif.Showcase = true;

            await _productImageFileWriteRepository.SaveAsync();
            return new();
        }
    }
}
