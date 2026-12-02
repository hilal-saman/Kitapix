using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using urun_oneri.Models;
using BCrypt.Net;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace urun_oneri.controllers
{
    [ApiController]
    [Route("api")]
    public class AuthController : ControllerBase
    {
        private readonly string _connectionString = "Server=localhost;Database=UrunOneriDB;Trusted_Connection=True;TrustServerCertificate=True;";

        private readonly IConfiguration _configuration;

        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        [HttpPost("register")]
        public IActionResult KayitOl([FromBody] RegisterRequestDto istek)
        {
            if (string.IsNullOrEmpty(istek.Email) || string.IsNullOrEmpty(istek.Sifre))
            {
                return BadRequest(new { mesaj = "E-posta ve şifre zorunludur!" });
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string kontrolSorgusu = "SELECT COUNT(*) FROM Kullanicilar WHERE Email = @Email";
                using (SqlCommand cmd = new SqlCommand(kontrolSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Email", istek.Email);
                    int kayitSayisi = (int)cmd.ExecuteScalar();

                    if (kayitSayisi > 0)
                    {
                        return BadRequest(new { mesaj = "Bu e-posta adresi zaten kullanılıyor." });
                    }
                }

                string kriptoluSifre = BCrypt.Net.BCrypt.HashPassword(istek.Sifre);

                string kayitSorgusu = "INSERT INTO Kullanicilar (Ad, Soyad, Email, SifreHash) VALUES (@Ad, @Soyad, @Email, @SifreHash)";
                using (SqlCommand cmd = new SqlCommand(kayitSorgusu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Ad", istek.Ad ?? "");
                    cmd.Parameters.AddWithValue("@Soyad", istek.Soyad ?? "");
                    cmd.Parameters.AddWithValue("@Email", istek.Email);
                    cmd.Parameters.AddWithValue("@SifreHash", kriptoluSifre);

                    cmd.ExecuteNonQuery();
                }
            }

            return Ok(new { mesaj = "Kayıt işlemi başarıyla tamamlandı!" });
        }

        [HttpPost("login")]
        public IActionResult GirisYap([FromBody] LoginRequestDto istek)
        {
            if (string.IsNullOrEmpty(istek.Email) || string.IsNullOrEmpty(istek.Sifre))
            {
                return BadRequest(new { mesaj = "E-posta ve şifre zorunludur!" });
            }

            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string sorgu = "SELECT Id, Ad, SifreHash FROM Kullanicilar WHERE Email = @Email";
                using (SqlCommand cmd = new SqlCommand(sorgu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Email", istek.Email);
                    
                    using (SqlDataReader okuyucu = cmd.ExecuteReader())
                    {
                        if (okuyucu.Read())
                        {
                            int kullaniciId = okuyucu.GetInt32(0);
                            string ad = okuyucu.GetString(1);
                            string dbSifreHash = okuyucu.GetString(2);

                            bool sifreDogrumu = BCrypt.Net.BCrypt.Verify(istek.Sifre, dbSifreHash);

                            if (!sifreDogrumu)
                            {
                                return BadRequest(new { mesaj = "Şifre hatalı!" });
                            }

                            string token = TokenUret(kullaniciId.ToString(), ad, istek.Email);

                            return Ok(new { 
                                mesaj = "Giriş başarılı!", 
                                token = token,
                                kullaniciAdi = ad
                            });
                        }
                        else
                        {
                            return BadRequest(new { mesaj = "Bu e-posta adresi bulunamadı." });
                        }
                    }
                }
            }
        }

        private string TokenUret(string id, string ad, string email)
        {
            var jwtKey = _configuration["JwtSettings:SecretKey"]
                ?? throw new InvalidOperationException(
                    "JWT anahtarı bulunamadı."
                );

            var gizliAnahtar = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey)
            );

            var imza = new SigningCredentials(
                gizliAnahtar,
                SecurityAlgorithms.HmacSha256
            );

            var biletBilgileri = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, id),
                new Claim(ClaimTypes.Name, ad),
                new Claim(ClaimTypes.Email, email)
            };

            var bilet = new JwtSecurityToken(
                claims: biletBilgileri,
                expires: DateTime.Now.AddHours(2),
                signingCredentials: imza
            );

            return new JwtSecurityTokenHandler().WriteToken(bilet);
        }

        [HttpPost("sifremi_unuttum_kontrol")]
        public IActionResult EpostaKontrol([FromBody] EpostaKontrolDto istek)
        {
            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string sorgu = "SELECT COUNT(*) FROM Kullanicilar WHERE Email = @Email";
                using (SqlCommand cmd = new SqlCommand(sorgu, baglanti))
                {
                    cmd.Parameters.AddWithValue("@Email", istek.Email);
                    int kayitSayisi = (int)cmd.ExecuteScalar();

                    if (kayitSayisi == 0)
                    {
                        return NotFound(new { mesaj = "Bu e-posta adresine ait bir hesap bulunamadı." });
                    }
                }
            }

            return Ok(new { mesaj = "E-posta doğrulandı, kod gönderilebilir." });
        }

        [HttpPost("sifre_yenile")]
        public IActionResult SifreYenile([FromBody] SifreYenileRequestDto istek)
        {
            using (SqlConnection baglanti = new SqlConnection(_connectionString))
            {
                baglanti.Open();

                string kontrolSorgusu = "SELECT SifreHash FROM Kullanicilar WHERE Email = @Email";
                string eskiSifreHash = "";

                using (SqlCommand cmdKontrol = new SqlCommand(kontrolSorgusu, baglanti))
                {
                    cmdKontrol.Parameters.AddWithValue("@Email", istek.Email);
                    var sonuc = cmdKontrol.ExecuteScalar();
                    
                    if (sonuc == null)
                    {
                        return NotFound(new { mesaj = "Bu e-posta adresine ait bir hesap bulunamadı." });
                    }
                    
                    eskiSifreHash = sonuc.ToString() ?? "";
                }

                bool sifreAyniMi = BCrypt.Net.BCrypt.Verify(istek.YeniSifre, eskiSifreHash);
                
                if (sifreAyniMi)
                {
                    return BadRequest(new { mesaj = "Güvenliğiniz için yeni şifreniz eski şifrenizle aynı olamaz. Lütfen farklı bir şifre belirleyiniz." });
                }

                string yeniSifreHash = BCrypt.Net.BCrypt.HashPassword(istek.YeniSifre);

                string guncelleSorgusu = "UPDATE Kullanicilar SET SifreHash = @YeniSifreHash WHERE Email = @Email";
                using (SqlCommand cmdGuncelle = new SqlCommand(guncelleSorgusu, baglanti))
                {
                    cmdGuncelle.Parameters.AddWithValue("@YeniSifreHash", yeniSifreHash);
                    cmdGuncelle.Parameters.AddWithValue("@Email", istek.Email);
                    cmdGuncelle.ExecuteNonQuery();
                }
            }

            return Ok(new { mesaj = "Şifreniz başarıyla güncellendi." });
        }
    }
}