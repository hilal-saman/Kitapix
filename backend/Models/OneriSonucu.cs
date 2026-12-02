namespace urun_oneri.Models
{
    public class OneriSonucu
    {
        public string? urun { get; set; }
        public double skor { get; set; }
        public string? kategori { get; set; }
        public int frekans { get; set; }
        public string? yazar { get; set; }
        public string? gorsel_link { get; set; }
        public double? fiyat { get; set; }
        public string? yayinevi { get; set; }
        public int fav_count {get; set;}
        public double? IndirimliFiyat { get; set; }
        public DateTime? YayinTarihi { get; set; }
        public int StokMiktari { get; set; }
        public bool YeniMi { get; set; }
        public int IndirimdeMi { get; set; }
        public string? Dil { get; set; }
        public string? KapakTuru { get; set; }
        public int DegerlendirmeSayisi { get; set; }
        public double? ToplamPuan { get; set; }
        public string? Barkod { get; set; }

    }
}