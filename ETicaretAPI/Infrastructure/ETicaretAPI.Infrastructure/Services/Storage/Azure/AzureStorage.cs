using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using ETicaretAPI.Application.Abstractions.Storage.Azure;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ETicaretAPI.Infrastructure.Services.Storage.Azure
{
    public class AzureStorage : Storage, IAzureStorage
    {
        readonly BlobServiceClient _blobServiceClient; //Azure'daki Blob Storage'a bağlanmayı sağlayan ana sınıf.
        BlobContainerClient _blobContainerClient;      //Azure'daki belirli bir container'a erişmek için kullanılır.
        public AzureStorage(IConfiguration configuration) //yapılandırma dosyalarındaki değerlere erişmeni sağlar.(appsettings.json)
        {
            _blobServiceClient = new(configuration["Storage:Azure"]); //Bu Azure Storage hesabına bağlan.
        }

        public async Task DeleteAsync(string containerName, string fileName)
        {
            //Belirtilen container'a erişim sağlayan nesneyi getirir.
            _blobContainerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            //Container içerisindeki tek bir dosyaya erişmeni sağlar.
            BlobClient blobClient = _blobContainerClient.GetBlobClient(fileName);
            await blobClient.DeleteAsync();
        }

        public List<string> GetFiles(string containerName)
        {
            _blobContainerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            return _blobContainerClient.GetBlobs().Select(b => b.Name).ToList();
        }

        public bool HasFile(string containerName, string fileName)
        {
            _blobContainerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            return _blobContainerClient.GetBlobs().Any(b => b.Name == fileName);//Container içerisindeki dosyaların ismini(koleksiyon).
        }

        public async Task<List<(string fileName, string pathOrContainerName)>> UploadAsync(string containerName, IFormFileCollection files)
        {
            _blobContainerClient = _blobServiceClient.GetBlobContainerClient(containerName);
            await _blobContainerClient.CreateIfNotExistsAsync();//Container yoksa oluşturur.
            await _blobContainerClient.SetAccessPolicyAsync(PublicAccessType.BlobContainer);//Container'ın erişim seviyesini belirliyor.

            List<(string fileName, string pathOrContainerName)> data = new();
            foreach (IFormFile file in files)
            {
                string fileNewName = await FileRenameAsync(containerName, file.Name, HasFile);

                BlobClient blobClient = _blobContainerClient.GetBlobClient(fileNewName);
                //Dosyayı Azure'a yükler.
                await blobClient.UploadAsync(file.OpenReadStream());//dosyanın içeriğini stream olarak okur.
                data.Add((fileNewName, $"{containerName}/{fileNewName}"));
            }
            return data;
        }
    }
}
