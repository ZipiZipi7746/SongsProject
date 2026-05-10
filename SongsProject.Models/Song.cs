using System.ComponentModel.DataAnnotations;

namespace SongsProject.Models
{
    public class Song
    {
        [Key]
        public int SongId { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; }

        [Required]
        [MaxLength(100)]
        public string ArtistName { get; set; }

        [MaxLength(50)]
        public string Genre { get; set; }

        public DateTime ReleaseDate { get; set; }

        [MaxLength(1000)]
        public string LyricsSummary { get; set; }

        public string AudioUrl { get; set; }

        public virtual ICollection<SongTag> SongTags { get; set; }
    }
}