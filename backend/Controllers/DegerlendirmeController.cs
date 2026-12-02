using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Security.Claims;
using urun_oneri.Models;

namespace urun_oneri.controllers
{
    [Route("api/degerlendirme")]
    [ApiController]
    public class DegerlendirmeController : ControllerBase
    {
        private readonly string _connectionString =
            "Server=localhost;Database=UrunOneriDB;Trusted_Connection=True;TrustServerCertificate=True;";

        [Authorize]
        [HttpPost]
        public IActionResult DegerlendirmeEkle([FromBody] DegerlendirmeDto istek)
        {
            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kullaniciId, out int id))
            {
                return Unauthorized();
            }

            if (string.IsNullOrWhiteSpace(istek.Barkod) ||
                istek.Barkod.Length > 50)
            {
                return BadRequest(new { mesaj = "Geçersiz barkod." });
            }

            if (!istek.Puan.HasValue || istek.Puan.Value < 0 || istek.Puan.Value > 10)
            {
                return BadRequest(new { mesaj = "Puan 0 ile 10 arasında olmalıdır." });
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                // Ürün mevcut mu?
                string urunSorgusu = @"
                    SELECT COUNT(*)
                    FROM UrunScraping
                    WHERE Barkod = @Barkod";

                using (SqlCommand cmd = new SqlCommand(urunSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Barkod", istek.Barkod);

                    int urunSayisi = Convert.ToInt32(cmd.ExecuteScalar());

                    if (urunSayisi == 0)
                    {
                        return NotFound(new { mesaj = "Ürün bulunamadı." });
                    }
                }

                // Değerlendirmeyi kaydet
                string ekleSorgusu = @"
                    INSERT INTO Degerlendirmeler
                    (KullaniciId, Barkod, Puan, Yorum)
                    VALUES
                    (@KullaniciId, @Barkod, @Puan, @Yorum)";

                using (SqlCommand cmd = new SqlCommand(ekleSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@KullaniciId", id);
                    cmd.Parameters.AddWithValue("@Barkod", istek.Barkod);
                    cmd.Parameters.AddWithValue("@Puan", istek.Puan.Value);
                    cmd.Parameters.AddWithValue(
                        "@Yorum",
                        string.IsNullOrWhiteSpace(istek.Yorum)
                            ? (object)DBNull.Value
                            : istek.Yorum.Trim()
                    );

                    try
                    {
                        cmd.ExecuteNonQuery();
                    }
                    catch (SqlException ex) when (ex.Number == 2601 || ex.Number == 2627)
                    {
                        return Conflict(new
                        {
                            mesaj = "Bu ürünü daha önce değerlendirdiniz."
                        });
                    }
                }
            }

            return Ok(new
            {
                mesaj = "Değerlendirmeniz başarıyla kaydedildi."
            });
        }
        
        [AllowAnonymous]
        [HttpGet("{barkod}")]
        public IActionResult DegerlendirmeleriGetir(string barkod)
        {
            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                int eskiDegerlendirmeSayisi = 0;
                double eskiOrtalama = 0;
                int favoriSayisi = 0;

                // Veri setindeki mevcut bilgileri getir
                string urunSorgusu = @"
                    SELECT TOP 1
                        DegerlendirmeSayisi,
                        ToplamPuan,
                        FavoriSayisi
                    FROM UrunScraping
                    WHERE Barkod = @Barkod";

                using (SqlCommand cmd = new SqlCommand(urunSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Barkod", barkod);

                    using (SqlDataReader okuyucu = cmd.ExecuteReader())
                    {
                        if (!okuyucu.Read())
                        {
                            return NotFound(new { mesaj = "Ürün bulunamadı." });
                        }

                        eskiDegerlendirmeSayisi = okuyucu.IsDBNull(0)
                            ? 0 : Convert.ToInt32(okuyucu.GetValue(0));

                        eskiOrtalama = okuyucu.IsDBNull(1)
                            ? 0 : Convert.ToDouble(okuyucu.GetValue(1));

                        favoriSayisi = okuyucu.IsDBNull(2)
                            ? 0 : Convert.ToInt32(okuyucu.GetValue(2));
                    }
                }

                string favoriSorgusu = @"
                    SELECT COUNT(*)
                    FROM Favoriler
                    WHERE Barkod = @Barkod";

                using (SqlCommand cmd = new SqlCommand(favoriSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Barkod", barkod);

                    int yeniFavoriSayisi = Convert.ToInt32(cmd.ExecuteScalar());

                    favoriSayisi += yeniFavoriSayisi;
                }

                int yeniDegerlendirmeSayisi = 0;
                double yeniToplamPuan = 0;

                var yorumlar = new List<object>();

                // Kitapix kullanıcılarının değerlendirmelerini getir
                string yorumSorgusu = @"
                    SELECT
                        k.Ad,
                        k.Soyad,
                        d.Puan,
                        d.Yorum,
                        d.OlusturmaTarihi
                    FROM Degerlendirmeler d
                    INNER JOIN Kullanicilar k ON d.KullaniciId = k.Id
                    WHERE d.Barkod = @Barkod
                    ORDER BY d.OlusturmaTarihi DESC";

                using (SqlCommand cmd = new SqlCommand(yorumSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Barkod", barkod);

                    using (SqlDataReader okuyucu = cmd.ExecuteReader())
                    {
                        while (okuyucu.Read())
                        {
                            int puan = okuyucu.GetInt32(2);

                            yeniDegerlendirmeSayisi++;
                            yeniToplamPuan += puan;

                            yorumlar.Add(new
                            {
                                ad = okuyucu.GetString(0),
                                soyad = okuyucu.GetString(1),
                                puan = puan,
                                yorum = okuyucu.IsDBNull(3)
                                    ? null : okuyucu.GetString(3),
                                tarih = okuyucu.GetDateTime(4)
                            });
                        }
                    }
                }

                int toplamDegerlendirmeSayisi =
                    eskiDegerlendirmeSayisi + yeniDegerlendirmeSayisi;

                double ortalamaPuan = toplamDegerlendirmeSayisi > 0
                    ? ((eskiOrtalama * eskiDegerlendirmeSayisi) + yeniToplamPuan)
                        / toplamDegerlendirmeSayisi
                    : 0;

                return Ok(new
                {
                    barkod,
                    ortalamaPuan = Math.Round(ortalamaPuan, 2),
                    degerlendirmeSayisi = toplamDegerlendirmeSayisi,
                    favoriSayisi,
                    yorumlar
                });
            }
        }
    }
}