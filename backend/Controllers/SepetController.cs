using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Security.Claims;
using urun_oneri.Models;

namespace urun_oneri.controllers
{
    [Route("api")]
    [ApiController]
    [Authorize]
    public class SepetController : ControllerBase
    {
        private readonly string _connectionString = "Server=localhost;Database=UrunOneriDB;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpPost("sepet/sync")]
        public IActionResult SepetEsitle([FromBody] SepetSyncRequestDto istek)
        {
            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(kullaniciId))
            {
                return Unauthorized(new { mesaj = "Geçersiz veya süresi dolmuş token." });
            }

            if (istek.SepetUrunleri == null)
            {
                return BadRequest(new { mesaj = "Geçersiz sepet." });
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                var kontrolEdilenBarkodlar = new HashSet<string>();

                foreach (var urun in istek.SepetUrunleri)
                {
                    if (urun == null ||
                        string.IsNullOrWhiteSpace(urun.Barkod) ||
                        urun.Barkod.Length > 50 ||
                        urun.Miktar <= 0)
                    {
                        return BadRequest(new { mesaj = "Geçersiz ürün bilgisi." });
                    }

                    if (!kontrolEdilenBarkodlar.Add(urun.Barkod))
                    {
                        return BadRequest(new { mesaj = "Tekrarlanan barkod bulundu." });
                    }

                    string stokSorgusu = @"
                        SELECT TOP 1 StokMiktari, AnaKategori, Urun
                        FROM UrunScraping
                        WHERE Barkod = @Barkod";

                    using (SqlCommand cmd = new SqlCommand(stokSorgusu, baglanti))
                    {
                        cmd.Parameters.AddWithValue("@Barkod", urun.Barkod);

                        using (SqlDataReader okuyucu = cmd.ExecuteReader())
                        {
                            if (!okuyucu.Read())
                            {
                                return BadRequest(new { mesaj = "Ürün bulunamadı." });
                            }

                            int stokMiktari = okuyucu.IsDBNull(0)
                                ? 0
                                : Convert.ToInt32(okuyucu["StokMiktari"]);

                            string kategori = okuyucu["AnaKategori"].ToString() ?? "";

                            if (kategori == "E-Kitap" && urun.Miktar > 1)
                            {
                                return BadRequest(new
                                {
                                    mesaj = "Aynı e-kitaptan yalnızca bir adet eklenebilir."
                                });
                            }

                            if (urun.Miktar > stokMiktari)
                            {
                                return BadRequest(new
                                {
                                    mesaj = $"{urun.UrunAdi} için yeterli stok bulunmuyor."
                                });
                            }

                            urun.UrunAdi = okuyucu["Urun"].ToString() ?? "";
                        }
                    }
                }

                using (SqlTransaction transaction = baglanti.BeginTransaction())
                {
                    string silSorgusu =
                        "DELETE FROM Sepetler WHERE KullaniciId = @KullaniciId";

                    using (SqlCommand cmdSil = new SqlCommand(
                        silSorgusu, baglanti, transaction))
                    {
                        cmdSil.Parameters.AddWithValue("@KullaniciId", kullaniciId);
                        cmdSil.ExecuteNonQuery();
                    }

                    foreach (var urun in istek.SepetUrunleri)
                    {
                        string ekleSorgusu = @"
                            INSERT INTO Sepetler
                            (KullaniciId, Barkod, UrunAdi, Miktar)
                            VALUES
                            (@KullaniciId, @Barkod, @UrunAdi, @Miktar)";

                        using (SqlCommand cmdEkle = new SqlCommand(
                            ekleSorgusu, baglanti, transaction))
                        {
                            cmdEkle.Parameters.AddWithValue("@KullaniciId", kullaniciId);
                            cmdEkle.Parameters.AddWithValue("@Barkod", urun.Barkod);
                            cmdEkle.Parameters.AddWithValue("@UrunAdi", urun.UrunAdi);
                            cmdEkle.Parameters.AddWithValue("@Miktar", urun.Miktar);

                            cmdEkle.ExecuteNonQuery();
                        }
                    }

                    transaction.Commit();
                }
            }

            return Ok(new
            {
                mesaj = "Sepet başarıyla veritabanına eşitlendi."
            });
        }

        [HttpGet("sepet")]
        public IActionResult SepetGetir()
        {

            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(kullaniciId)) 
            {
                return Unauthorized(new { mesaj = "Geçersiz veya süresi dolmuş token." });
            }

            var sepetListesi = new List<SepetDto>();

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();
                
                string sorgu = "SELECT Barkod, UrunAdi, Miktar FROM Sepetler WHERE KullaniciId = @KullaniciId";
                using (SqlCommand cmd = new SqlCommand(sorgu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@KullaniciId", kullaniciId);
                    
                    using (SqlDataReader okuyucu = cmd.ExecuteReader())
                    {
                        while (okuyucu.Read())
                        {
                            sepetListesi.Add(new SepetDto
                            {
                                Barkod = okuyucu.GetString(0),
                                UrunAdi = okuyucu.GetString(1),
                                Miktar = okuyucu.GetInt32(2)
                            });
                        }
                    }
                }
            }

            return Ok(sepetListesi);
        }
    }
}