using Microsoft.AspNetCore.Diagnostics;
using System.Net;
using System.Net.Mime;
using System.Text.Json;

namespace ETicaretAPI.API.Extensions
{
    public static class ConfigureExceptionHandlerExtension
    {
        // Extention (genişletme) metotları barındıran sınıflar 'static' olmak zorundadır.
        public static void ConfigureExceptionHandler<T>(this WebApplication webApplication, ILogger<T> logger)
        {
            webApplication.UseExceptionHandler(builder =>
            {
                builder.Run(async context =>
                {
                    context.Response.StatusCode = (int)HttpStatusCode.InternalServerError; //Varsayılan olarak 500
                    context.Response.ContentType = MediaTypeNames.Application.Json; //Türü json

                    //hata detaylarını IExceptionHandlerFeature'dan alır.
                    var contextFeature = context.Features.Get<IExceptionHandlerFeature>();

                    if (contextFeature != null)
                    {
                        //Varsa hatanın mesajını 'Error' seviyesinde kaydeder.
                        logger.LogError(contextFeature.Error.Message);

                        await context.Response.WriteAsync(JsonSerializer.Serialize(new
                        {
                            StatusCode = context.Response.StatusCode,
                            Message = contextFeature.Error.Message,
                            Title = "Hata!"
                        }));
                    }
                });
            });
        }
    }
}
