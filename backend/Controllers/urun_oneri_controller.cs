using Microsoft.AspNetCore.Mvc;
using urun_oneri.Services;
using urun_oneri.Models;

namespace urun_oneri.controllers
{
    [ApiController]
    [Route("api")]
    public class OneriController : ControllerBase
    {
        private readonly Oneri_Servisi oneri_servisi;

        public OneriController(Oneri_Servisi oneriservisi)
        {
            oneri_servisi = oneriservisi;
        }

        [HttpPost("urun_oneri")]
        public async Task<List<OneriSonucu>> OneriAl([FromBody] OneriRequestDto urunler_paket)
        {
            var oneriler = await oneri_servisi.Oneri(urunler_paket);
            return oneriler;
        }

        [HttpPost("kategori_urunleri")]
        public async Task<List<OneriSonucu>> KategoriUrunleriAl([FromBody] KategoriRequestDto kategori_paket)
        {
            var urunler = await oneri_servisi.KategoriUrunleriGetir(kategori_paket);
            return urunler;
        }

        [HttpPost("arama")]
        public async Task<List<OneriSonucu>> AramaYap([FromBody] AramaRequestDto arama_paket)
        {
            var urunler = await oneri_servisi.AramaYap(arama_paket);
            return urunler;
        }

        [HttpGet("tum_urunler")]
        public async Task<List<OneriSonucu>> TumUrunleriGetir()
        {
            var urunler = await oneri_servisi.TumUrunleriGetir();
            return urunler;
        }

        
        [HttpGet("urun_detay/{barkod}")]
        public async Task<UrunDetay?> UrunDetayiniGetir(string barkod)
        {
            var urun = await oneri_servisi.UrunDetayGetir(barkod);
            return urun;
        }

        [HttpGet("yazarin_kitaplari/{barkod}")]
        public async Task<List<UrunDetay>> YazarinKitaplariniGetir(string barkod)
        {
            var kitaplar = await oneri_servisi.YazarinKitaplariniGetir(barkod);
            return kitaplar;
        }
        
    }
}