using System.Text;
using System.Text.Json;
using urun_oneri.Models;

namespace urun_oneri.Services
{
    public class Oneri_Servisi
    {
        private readonly HttpClient http_client;

        public Oneri_Servisi(HttpClient httpclient)
        {
            http_client = httpclient;
        }

        public async Task<List<OneriSonucu>> Oneri(OneriRequestDto urunler_paket)
        {

            string json_urunler = JsonSerializer.Serialize(urunler_paket);

            var http_urunler = new StringContent(json_urunler, Encoding.UTF8, "application/json");

            HttpResponseMessage response = await http_client.PostAsync("http://127.0.0.1:8000/urun_oneri", http_urunler);

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();

            var sonuc = JsonSerializer.Deserialize<List<OneriSonucu>>(
                json_veri,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            return sonuc ?? new List<OneriSonucu>();
        }

        public async Task<List<OneriSonucu>> KategoriUrunleriGetir(KategoriRequestDto kategori_paket)
        {
            string json_paket = JsonSerializer.Serialize(kategori_paket);
            var http_icerik = new StringContent(json_paket, Encoding.UTF8, "application/json");

            HttpResponseMessage response = await http_client.PostAsync("http://127.0.0.1:8000/kategori_urunleri", http_icerik);

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();
            
            var sonuc = JsonSerializer.Deserialize<List<OneriSonucu>>(
                json_veri,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            return sonuc ?? new List<OneriSonucu>();
        }

        public async Task<List<OneriSonucu>> AramaYap(AramaRequestDto arama_paket)
        {
            string json_paket = JsonSerializer.Serialize(arama_paket);
            var http_icerik = new StringContent(json_paket, Encoding.UTF8, "application/json");

            HttpResponseMessage response = await http_client.PostAsync("http://127.0.0.1:8000/arama", http_icerik);

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();
            var sonuc = JsonSerializer.Deserialize<List<OneriSonucu>>(
                json_veri,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            return sonuc ?? new List<OneriSonucu>();
        }

        public async Task<List<OneriSonucu>> TumUrunleriGetir()
        {
            HttpResponseMessage response = await http_client.GetAsync("http://127.0.0.1:8000/api/tum_urunler");

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();
            
            var sonuc = JsonSerializer.Deserialize<List<OneriSonucu>>(
                json_veri,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            return sonuc ?? new List<OneriSonucu>();
        }

        
        public async Task<UrunDetay?> UrunDetayGetir(string barkod)
        {
            HttpResponseMessage response = await http_client.GetAsync(
                $"http://127.0.0.1:8000/urun_detay/{barkod}"
            );

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();

            var sonuc = JsonSerializer.Deserialize<UrunDetay>(json_veri);

            return sonuc;
        }

        public async Task<List<UrunDetay>> YazarinKitaplariniGetir(string barkod)
        {
            HttpResponseMessage response = await http_client.GetAsync(
                $"http://127.0.0.1:8000/yazarin_kitaplari/{barkod}"
            );

            response.EnsureSuccessStatusCode();

            string json_veri = await response.Content.ReadAsStringAsync();

            var sonuc = JsonSerializer.Deserialize<List<UrunDetay>>(
                json_veri,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            return sonuc ?? new List<UrunDetay>();
        }

    }
}