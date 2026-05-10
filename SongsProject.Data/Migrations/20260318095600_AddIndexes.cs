using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SongsProject.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameIndex(
                name: "IX_Recommendations_UserId",
                table: "Recommendations",
                newName: "IX_Recommendation_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_ListeningHistories_UserId",
                table: "ListeningHistories",
                newName: "IX_ListeningHistory_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_ListeningHistories_SongId",
                table: "ListeningHistories",
                newName: "IX_ListeningHistory_SongId");

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "Users",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Song_Genre",
                table: "Songs",
                column: "Genre");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Users_Email",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_Song_Genre",
                table: "Songs");

            migrationBuilder.RenameIndex(
                name: "IX_Recommendation_UserId",
                table: "Recommendations",
                newName: "IX_Recommendations_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_ListeningHistory_UserId",
                table: "ListeningHistories",
                newName: "IX_ListeningHistories_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_ListeningHistory_SongId",
                table: "ListeningHistories",
                newName: "IX_ListeningHistories_SongId");

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "Users",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");
        }
    }
}
