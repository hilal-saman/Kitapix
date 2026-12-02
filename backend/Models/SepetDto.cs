namespace urun_oneri.Models
{
    public class SepetSyncRequestDto
    {
        public List<SepetDto> SepetUrunleri { get; set; } = new List<SepetDto>();
    }

    public class SepetDto
    {
        public string Barkod { get; set; } = string.Empty;
        public string UrunAdi { get; set; } = string.Empty;
        public int Miktar { get; set; }
    }
}