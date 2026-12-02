using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System;
using System.Collections.Generic;
using System.Data;
using System.Security.Claims;

namespace urun_oneri.controllers
{
    [Route("api/siparisler")]
    [ApiController]
    [Authorize]
    public class SiparisController : ControllerBase
    {
        private readonly string _connectionString =
            "Server=localhost;Database=UrunOneriDB;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpPost]
        public IActionResult SiparisOlustur()
        {
            string? kimlik = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kimlik, out int kullaniciId))
            {
                return Unauthorized(new { mesaj = "Geçersiz kullanıcı bilgisi." });
            }

            using var baglanti = new SqlConnection(_connectionString);
            baglanti.Open();

            using var islem = baglanti.BeginTransaction();

            var urunler = new List<(
                string Barkod,
                string UrunAdi,
                string? GorselLink,
                int Miktar,
                decimal BirimFiyat
            )>();

            const string sepetSorgusu = @"
                SELECT
                    s.Barkod,
                    s.Miktar,
                    u.Urun,
                    u.GorselLink,
                    u.AnaKategori,
                    u.StokMiktari,
                    CASE
                        WHEN u.IndirimdeMi = 1
                            AND u.IndirimliFiyat > 0
                            AND u.IndirimliFiyat < u.Fiyat
                        THEN u.IndirimliFiyat
                        ELSE u.Fiyat
                    END AS BirimFiyat
                FROM dbo.Sepetler AS s WITH (UPDLOCK, HOLDLOCK)
                OUTER APPLY
                (
                    SELECT TOP (1)
                        Urun,
                        GorselLink,
                        AnaKategori,
                        StokMiktari,
                        IndirimdeMi,
                        TRY_CONVERT(decimal(18,2), Fiyat) AS Fiyat,
                        TRY_CONVERT(decimal(18,2), [IndırımliFiyat]) AS IndirimliFiyat
                    FROM dbo.UrunScraping
                    WHERE Barkod = s.Barkod
                ) AS u
                WHERE s.KullaniciId = @KullaniciId;";

            using (var cmd = new SqlCommand(sepetSorgusu, baglanti, islem))
            {
                cmd.Parameters.Add("@KullaniciId", SqlDbType.Int).Value = kullaniciId;

                using var okuyucu = cmd.ExecuteReader();

                while (okuyucu.Read())
                {
                    string barkod = okuyucu["Barkod"].ToString() ?? "";
                    string urunAdi = okuyucu["Urun"].ToString() ?? "";
                    string kategori = okuyucu["AnaKategori"].ToString() ?? "";
                    int miktar = Convert.ToInt32(okuyucu["Miktar"]);

                    if (string.IsNullOrWhiteSpace(barkod) ||
                        string.IsNullOrWhiteSpace(urunAdi))
                    {
                        return BadRequest(new
                        {
                            mesaj = "Sepetteki bir ürünün bilgilerine ulaşılamadı."
                        });
                    }

                    int stok = okuyucu["StokMiktari"] == DBNull.Value
                        ? 0
                        : Convert.ToInt32(okuyucu["StokMiktari"]);

                    if (miktar <= 0 || miktar > stok)
                    {
                        return BadRequest(new
                        {
                            mesaj = $"{urunAdi} için sepetteki miktar geçersiz veya stok yetersiz."
                        });
                    }

                    if (kategori == "E-Kitap" && miktar > 1)
                    {
                        return BadRequest(new
                        {
                            mesaj = $"{urunAdi} bir e-kitap olduğu için yalnızca 1 adet alınabilir."
                        });
                    }

                    if (okuyucu["BirimFiyat"] == DBNull.Value)
                    {
                        return BadRequest(new { mesaj = $"{urunAdi} için fiyat bulunamadı." });
                    }

                    decimal birimFiyat = Convert.ToDecimal(okuyucu["BirimFiyat"]);

                    if (birimFiyat < 0)
                    {
                        return BadRequest(new { mesaj = $"{urunAdi} için fiyat geçersiz." });
                    }

                   string? gorselLink = okuyucu["GorselLink"] as string;

                    urunler.Add((barkod, urunAdi, gorselLink, miktar, birimFiyat));
                }
            }

            if (urunler.Count == 0)
            {
                return BadRequest(new { mesaj = "Sepetiniz boş." });
            }

            const string siparisEkle = @"
                INSERT INTO dbo.Siparisler (KullaniciId)
                OUTPUT INSERTED.Id
                VALUES (@KullaniciId);";

            int siparisId;

            using (var cmd = new SqlCommand(siparisEkle, baglanti, islem))
            {
                cmd.Parameters.Add("@KullaniciId", SqlDbType.Int).Value = kullaniciId;
                siparisId = Convert.ToInt32(cmd.ExecuteScalar());
            }

            const string urunEkle = @"
                INSERT INTO dbo.SiparisUrunleri
                    (SiparisId, Barkod, UrunAdi, GorselLink, Miktar, BirimFiyat)
                VALUES
                    (@SiparisId, @Barkod, @UrunAdi, @GorselLink, @Miktar, @BirimFiyat);";

            foreach (var urun in urunler)
            {
                using var cmd = new SqlCommand(urunEkle, baglanti, islem);

                cmd.Parameters.Add("@SiparisId", SqlDbType.Int).Value = siparisId;
                cmd.Parameters.Add("@Barkod", SqlDbType.NVarChar, 50).Value = urun.Barkod;
                cmd.Parameters.Add("@UrunAdi", SqlDbType.NVarChar, 255).Value = urun.UrunAdi;
                cmd.Parameters.Add("@GorselLink", SqlDbType.NVarChar, 2048).Value = (object?)urun.GorselLink ?? DBNull.Value;
                cmd.Parameters.Add("@Miktar", SqlDbType.Int).Value = urun.Miktar;

                var fiyatParametresi = cmd.Parameters.Add("@BirimFiyat", SqlDbType.Decimal);
                fiyatParametresi.Precision = 18;
                fiyatParametresi.Scale = 2;
                fiyatParametresi.Value = urun.BirimFiyat;

                cmd.ExecuteNonQuery();
            }

            const string sepetiTemizle = @"
                DELETE FROM dbo.Sepetler
                WHERE KullaniciId = @KullaniciId;";

            using (var cmd = new SqlCommand(sepetiTemizle, baglanti, islem))
            {
                cmd.Parameters.Add("@KullaniciId", SqlDbType.Int).Value = kullaniciId;
                cmd.ExecuteNonQuery();
            }

            islem.Commit();

            return Ok(new
            {
                mesaj = "Siparişiniz oluşturuldu.",
                siparisId = siparisId
            });
        }

        [HttpGet]
        public IActionResult SiparislerimiGetir()
        {
            string? kimlik = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(kimlik, out int kullaniciId))
            {
                return Unauthorized(new { mesaj = "Geçersiz kullanıcı bilgisi." });
            }

            const string sorgu = @"
                SELECT
                    s.Id AS SiparisId,
                    s.SiparisTarihi,
                    u.Barkod,
                    u.UrunAdi,
                    u.GorselLink,
                    u.Miktar,
                    u.BirimFiyat
                FROM dbo.Siparisler AS s
                INNER JOIN dbo.SiparisUrunleri AS u ON u.SiparisId = s.Id
                WHERE s.KullaniciId = @KullaniciId
                ORDER BY s.SiparisTarihi DESC, s.Id DESC, u.Id ASC;";

            using var baglanti = new SqlConnection(_connectionString);
            baglanti.Open();

            using var cmd = new SqlCommand(sorgu, baglanti);
            cmd.Parameters.Add("@KullaniciId", SqlDbType.Int).Value = kullaniciId;

            using var okuyucu = cmd.ExecuteReader();

            var siparisler = new List<SiparisOzeti>();
            SiparisOzeti? mevcutSiparis = null;

            while (okuyucu.Read())
            {
                int siparisId = (int)okuyucu["SiparisId"];

                if (mevcutSiparis == null || mevcutSiparis.SiparisId != siparisId)
                {
                    mevcutSiparis = new SiparisOzeti
                    {
                        SiparisId = siparisId,
                        SiparisTarihi = (DateTime)okuyucu["SiparisTarihi"]
                    };

                    siparisler.Add(mevcutSiparis);
                }

                var urun = new SiparisUrunOzeti
                {
                    Barkod = (string)okuyucu["Barkod"],
                    UrunAdi = (string)okuyucu["UrunAdi"],
                    GorselLink = okuyucu["GorselLink"] as string,
                    Miktar = (int)okuyucu["Miktar"],
                    BirimFiyat = (decimal)okuyucu["BirimFiyat"]
                };

                mevcutSiparis.Urunler.Add(urun);
                mevcutSiparis.ToplamTutar += urun.BirimFiyat * urun.Miktar;
            }

            return Ok(siparisler);
        }

        private class SiparisOzeti
        {
            public int SiparisId { get; set; }
            public DateTime SiparisTarihi { get; set; }
            public decimal ToplamTutar { get; set; }
            public List<SiparisUrunOzeti> Urunler { get; set; } = new();
        }

        private class SiparisUrunOzeti
        {
            public string Barkod { get; set; } = "";
            public string UrunAdi { get; set; } = "";
            public string? GorselLink { get; set; }
            public int Miktar { get; set; }
            public decimal BirimFiyat { get; set; }
        }
    }
}