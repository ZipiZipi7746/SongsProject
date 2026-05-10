using Microsoft.EntityFrameworkCore;
using SongsProject.Models;
namespace SongsProject.Data
{
    public class SongsDbContext : DbContext
    {
        public SongsDbContext(DbContextOptions<SongsDbContext> options) : base(options) { }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<SongTag>().HasKey(st => new { st.SongId, st.TagId });

            // אינדקס להיסטוריית האזנה לפי משתמש
            modelBuilder.Entity<ListeningHistory>()
                .HasIndex(h => h.UserId)
                .HasDatabaseName("IX_ListeningHistory_UserId");

            // אינדקס להיסטוריית האזנה לפי שיר
            modelBuilder.Entity<ListeningHistory>()
                .HasIndex(h => h.SongId)
                .HasDatabaseName("IX_ListeningHistory_SongId");

            // אינדקס להמלצות לפי משתמש
            modelBuilder.Entity<Recommendation>()
                .HasIndex(r => r.UserId)
                .HasDatabaseName("IX_Recommendation_UserId");

            // אינדקס לשירים לפי ז'אנר
            modelBuilder.Entity<Song>()
                .HasIndex(s => s.Genre)
                .HasDatabaseName("IX_Song_Genre");

            // אינדקס למשתמשים לפי אימייל - חיפוש מהיר בהתחברות
            modelBuilder.Entity<Users>()
                .HasIndex(u => u.Email)
                .IsUnique()
                .HasDatabaseName("IX_Users_Email");
        }

        public DbSet<Users> Users { get; set; }
        public DbSet<Song> Songs { get; set; }
        public DbSet<ListeningHistory> ListeningHistories { get; set; }
        public DbSet<Tag> Tags { get; set; }
        public DbSet<SongTag> SongTags { get; set; }
        public DbSet<Recommendation> Recommendations { get; set; }
    }
}