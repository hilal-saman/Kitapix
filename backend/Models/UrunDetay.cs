
namespace urun_oneri.Models
{
    public class UrunDetay
    {
        public string? AnaKategori { get; set; }
        public string? AltKategori { get; set; }
        public string? Yayinevi { get; set; }
        public string? Yazar { get; set; }
        public string? GorselLink { get; set; }

        public double Fiyat { get; set; }
        public int FavCount { get; set; }
        public double? IndirimliFiyat { get; set; }

        public DateTime? YayinTarihi { get; set; }
        public bool YeniMi { get; set; }

        public int StokMiktari { get; set; }
        public int IndirimdeMi { get; set; }

        public string? Barkod { get; set; }
        public string? Dil { get; set; }
        public string? KapakTuru { get; set; }

        public int DegerlendirmeSayisi { get; set; }
        public double? ToplamPuan { get; set; }

        public string? Urun { get; set; }

        public List<UrunFormat>? Formatlar { get; set; }
    }
}
