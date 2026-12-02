using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Security.Claims;
using urun_oneri.Models;

namespace urun_oneri.controllers
{
    [Route("api/favoriler")]
    [ApiController]
    [Authorize]
    public class FavoriController : ControllerBase
    {
        private readonly string _connectionString =
            "Server=localhost;Database=UrunOneriDB;Trusted_Connection=True;TrustServerCertificate=True;";

        // FAVORİYE EKLE
        [HttpPost]
        public IActionResult FavoriyeEkle([FromBody] FavoriDto istek)
        {
            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kullaniciId, out int id))
            {
                return Unauthorized();
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string urunSorgusu = @"
                    SELECT COUNT(*)
                    FROM UrunScraping
                    WHERE Barkod = @Barkod";

                using (SqlCommand cmd = new SqlCommand(urunSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Barkod", istek.Barkod);

                    if (Convert.ToInt32(cmd.ExecuteScalar()) == 0)
                    {
                        return NotFound(new { mesaj = "Ürün bulunamadı." });
                    }
                }

                string ekleSorgusu = @"
                    INSERT INTO Favoriler (KullaniciId, Barkod)
                    VALUES (@KullaniciId, @Barkod)";

                using (SqlCommand cmd = new SqlCommand(ekleSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@KullaniciId", id);
                    cmd.Parameters.AddWithValue("@Barkod", istek.Barkod);

                    try
                    {
                        cmd.ExecuteNonQuery();
                    }
                    catch (SqlException ex) when (ex.Number == 2601 || ex.Number == 2627)
                    {
                        return Ok(new
                        {
                            mesaj = "Ürün zaten favorilerinizde."
                        });
                    }
                }
            }

            return Ok(new { mesaj = "Ürün favorilere eklendi." });
        }

        // FAVORİDEN ÇIKAR
        [HttpDelete("{barkod}")]
        public IActionResult FavoridenCikar(string barkod)
        {
            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kullaniciId, out int id))
            {
                return Unauthorized();
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string silSorgusu = @"
                    DELETE FROM Favoriler
                    WHERE KullaniciId = @KullaniciId
                    AND Barkod = @Barkod";

                using (SqlCommand cmd = new SqlCommand(silSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@KullaniciId", id);
                    cmd.Parameters.AddWithValue("@Barkod", barkod);

                    cmd.ExecuteNonQuery();
                }
            }

            return Ok(new { mesaj = "Ürün favorilerden çıkarıldı." });
        }

        // KULLANICININ FAVORİLERİNİ GETİR
        [HttpGet]
        public IActionResult FavorileriGetir()
        {
            var kullaniciId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kullaniciId, out int id))
            {
                return Unauthorized();
            }

            var favoriler = new List<string>();

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string sorgu = @"
                    SELECT Barkod
                    FROM Favoriler
                    WHERE KullaniciId = @KullaniciId
                    ORDER BY EklenmeTarihi DESC";

                using (SqlCommand cmd = new SqlCommand(sorgu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@KullaniciId", id);

                    using (SqlDataReader okuyucu = cmd.ExecuteReader())
                    {
                        while (okuyucu.Read())
                        {
                            favoriler.Add(okuyucu.GetString(0));
                        }
                    }
                }
            }

            return Ok(favoriler);
        }
    }
}