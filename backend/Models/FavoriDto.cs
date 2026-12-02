using System.ComponentModel.DataAnnotations;

namespace urun_oneri.Models
{
    public class FavoriDto
    {
        [Required]
        [MaxLength(50)]
        public string Barkod { get; set; } = string.Empty;
    }
}