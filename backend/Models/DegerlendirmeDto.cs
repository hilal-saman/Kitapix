using System.ComponentModel.DataAnnotations;

namespace urun_oneri.Models
{
    public class DegerlendirmeDto
    {
        [Required]
        public string Barkod { get; set; } = string.Empty;

        [Required]
        [Range(0, 10)]
        public int? Puan { get; set; }

        [MaxLength(1000)]
        public string? Yorum { get; set; }
    }
}