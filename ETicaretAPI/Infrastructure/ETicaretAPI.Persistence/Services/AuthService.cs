using ETicaretAPI.Application.Abstractions.Services;
using ETicaretAPI.Application.Abstractions.Token;
using ETicaretAPI.Application.DTOs;
using ETicaretAPI.Application.Exceptions;
using ETicaretAPI.Application.Helpers;
using ETicaretAPI.Domain.Entities.Identity;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace ETicaretAPI.Persistence.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<Domain.Entities.Identity.AppUser> _usermanager;
        readonly ITokenHandler _tokenHandler;
        readonly IConfiguration _configuration;
        readonly SignInManager<Domain.Entities.Identity.AppUser> _signInManager;
        readonly IUserService _userService;
        readonly IMailService _mailService;
        public AuthService(
            UserManager<AppUser> userManager,
            ITokenHandler tokenHandler,
            IConfiguration configuration,
            SignInManager<AppUser> signInManager,
            IUserService userService,
            IMailService mailService)
        {
            _usermanager = userManager;
            _tokenHandler = tokenHandler;
            _configuration = configuration;
            _signInManager = signInManager;
            _userService = userService;
            _mailService = mailService;
        }

        public async Task<Token> GoogleLoginAsync(string idToken, int accessTokenLifeTime)
        {
            //Client_ID eşleştirmesiyle gelen tokenın bizim uygulamamız için mi üretildiğini kontrol ediyoruz.
            var settings = new GoogleJsonWebSignature.ValidationSettings()
            {
                Audience = new List<string> { _configuration["ExternalLoginSettings:Google:Client_ID"]! }
            };

            //token'ın imzasını ve geçerliliğini doğruluyoruz. Geçerliyse kullanıcının bilgilerini içeren payload döner.
            var payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);

            //Google'ın bu kullanıcıya atadığı ID (Subject) ile dış giriş bilgisi oluşturuyoruz.
            var info = new UserLoginInfo("GOOGLE", payload.Subject, "GOOGLE");

            //Google hesabıyla daha önce sistemimize giriş yapılmış mı diye AspNetUserLogins tablosundan kontrol ediyoruz.
            Domain.Entities.Identity.AppUser user = await _usermanager.FindByLoginAsync(info.LoginProvider, info.ProviderKey);

            Boolean result = user != null;
            if (user == null)
            {
                user = await _usermanager.FindByEmailAsync(payload.Email);
                if (user == null)
                {
                    user = new()
                    {
                        Id = Guid.NewGuid().ToString(),
                        Email = payload.Email,
                        UserName = payload.Email,
                        NameSurname = payload.Name,
                    };
                    var identityResult = await _usermanager.CreateAsync(user);
                    result = identityResult.Succeeded;
                }
            }

            if (result)
                await _usermanager.AddLoginAsync(user, info);
            else
                throw new Exception("Invalid external authanctication.");

            //Clienta verilmek üzere Access Token üretiyoruz.
            Token token = _tokenHandler.CreateAccessToken(accessTokenLifeTime, user);
            await _userService.UpdateRefreshTokenAsync(token.RefreshToken, user, token.Expiration, 10);

            return token;
        }

        public async Task<Token> LoginAsync(string usernameOrEmail, string password, int accessTokenLifeTime)
        {
            Domain.Entities.Identity.AppUser user = await _usermanager.FindByNameAsync(usernameOrEmail);
            if (user == null)
                user = await _usermanager.FindByEmailAsync(usernameOrEmail);

            if (user == null)
                throw new NotFoundUserException();

            SignInResult result = await _signInManager.CheckPasswordSignInAsync(user, password, false);
            if (result.Succeeded)
            {
                Token token = _tokenHandler.CreateAccessToken(accessTokenLifeTime, user);
                await _userService.UpdateRefreshTokenAsync(token.RefreshToken, user, token.Expiration, 10); 
                return token;
            }

            throw new AuthenticationErrorException();
        }

        public async Task PasswordResetAsnyc(string email)
        {
            AppUser user = await _usermanager.FindByEmailAsync(email);
            if (user != null)
            {
                string resetToken = await _usermanager.GeneratePasswordResetTokenAsync(user);
                resetToken = resetToken.UrlEncode();

                await _mailService.SendPasswordResetMailAsync(email, user.Id, resetToken);
            }
        }

        public async Task<Token> RefreshTokenLoginAsync(string refreshToken)
        {
            AppUser? user = await _usermanager.Users.FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);
            if (user != null && user?.RefreshTokenEndDate > DateTime.UtcNow)
            {
                Token token = _tokenHandler.CreateAccessToken(15, user);
                await _userService.UpdateRefreshTokenAsync(token.RefreshToken, user, token.Expiration, 15);
                return token;
            }
            else
                throw new NotFoundUserException();
        }

        public async Task<bool> VerifyResetTokenAsync(string resetToken, string userId)
        {
            AppUser user = await _usermanager.FindByIdAsync(userId);
            if (user != null)
            {
                resetToken = resetToken.UrlDecode();
                return await _usermanager.VerifyUserTokenAsync(user, _usermanager.Options.Tokens.PasswordResetTokenProvider, "ResetPassword", resetToken);
            }
            return false;
        }
    }
}
