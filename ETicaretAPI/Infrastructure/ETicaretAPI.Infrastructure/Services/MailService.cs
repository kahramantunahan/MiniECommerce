using ETicaretAPI.Application.Abstractions.Services;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;

namespace ETicaretAPI.Infrastructure.Services
{
    public class MailService : IMailService
    {
        readonly IConfiguration _configuration;
        public MailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendCompletedOrderMailAsync(string to, string orderCode, DateTime orderDate, string userName)
        {
            string mail = $@"
        Sayın {userName},<br><br>
        {orderDate:dd.MM.yyyy} tarihinde oluşturmuş olduğunuz 
        <strong>{orderCode}</strong> numaralı siparişinizin hazırlık süreci tamamlanmıştır ve siparişiniz kargo firmasına teslim edilmiştir.<br><br>
        Siparişinizin en kısa sürede tarafınıza ulaştırılmasını dileriz.<br><br>
        Bizi tercih ettiğiniz için teşekkür eder, keyifli alışverişler dileriz.<br><br>
        Saygılarımızla,<br>
        E-Ticaret Ekibi";

            await SendMailAsync(to, $"{orderCode} Numaralı Siparişiniz Tamamlanmıştır", mail);
        }

        public async Task SendMailAsync(string to, string subject, string body, bool isBodyHtml = true)
        {
            await SendMailAsync(new[] { to }, subject, body, isBodyHtml);
        }

        public async Task SendMailAsync(string[] tos, string subject, string body, bool isBodyHtml = true)
        {
            MailMessage mail = new();
            mail.IsBodyHtml = isBodyHtml;
            foreach (var to in tos)
                mail.To.Add(to);
            mail.Subject = subject;
            mail.Body = body;
            mail.From = new(_configuration["Mail:Username"], "E-Ticaret", System.Text.Encoding.UTF8);

            SmtpClient smtp = new();
            smtp.Credentials = new NetworkCredential(_configuration["Mail:Username"], _configuration["Mail:Password"]);
            smtp.Port = 587;
            smtp.EnableSsl = true;
            smtp.Host = _configuration["Mail:Host"];
            await smtp.SendMailAsync(mail);
        }

        public async Task SendPasswordResetMailAsync(string to, string userId, string resetToken)
        {
            StringBuilder mail = new();
            mail.AppendLine("Merhaba,<br>Şifre yenileme talebiniz alınmıştır. Şifrenizi güncellemek için lütfen aşağıdaki bağlantıya tıklayın:<br><strong><a target=\"_blank\" href=\"");
            mail.AppendLine(_configuration["AngularClientUrl"]);
            mail.AppendLine("/update-password/");
            mail.AppendLine(userId);
            mail.AppendLine("/");
            mail.AppendLine(resetToken);
            mail.AppendLine("\">Yeni Şifre Oluştur</a></strong><br><br><span style=\"font-size:12px; color:#666;\"><strong>Not:</strong> Bu talebi siz yapmadıysanız lütfen bu e-postayı dikkate almayınız.</span><br><br>Saygılarımızla,<br><strong> Mini | E-Ticaret</strong>");

            await SendMailAsync(to, "Şifre Yenileme Talebi", mail.ToString());
        }
    }
}
