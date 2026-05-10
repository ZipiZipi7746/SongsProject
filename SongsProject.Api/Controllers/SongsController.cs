using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SongsProject.Models;
using SongsProject.Services;
using SongsProject.Services.Interfaces;

namespace SongsProject.Api.Controllers
{
    /// <summary>
    /// Controller לניהול שירים - מטפל בכל הפעולות על שירים:
    /// שליפה, הוספה, עדכון, מחיקה והעלאת שיר חדש עם ניתוח AI
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // כל הפעולות דורשות התחברות
    public class SongsController : ControllerBase
    {
        private readonly ISongService _service;
        private readonly RecommendationEngineService _recommendationEngine;
        private readonly AIService _aiService;

        public SongsController(ISongService service, RecommendationEngineService recommendationEngine, AIService aiService)
        {
            _service = service;
            _recommendationEngine = recommendationEngine;
            _aiService = aiService;
        }

        /// <summary>
        /// מחזיר את כל השירים במאגר
        /// </summary>
        [HttpGet]
        public IActionResult GetAll() => Ok(_service.GetAll());

        /// <summary>
        /// מחזיר שיר לפי מזהה
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var song = await _service.GetByIdAsync(id);
            if (song == null) return NotFound();
            return Ok(song);
        }

        /// <summary>
        /// מוסיף שיר חדש למאגר
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Add(Song song) => Ok(await _service.AddAsync(song));

        /// <summary>
        /// מעדכן שדות ספציפיים בשיר קיים
        /// </summary>
        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] Dictionary<string, object> fields)
        {
            var result = await _service.UpdateAsync(id, fields);
            if (result == null) return NotFound();
            return Ok(result);
        }

        /// <summary>
        /// מוחק שיר לפי מזהה, כולל קובץ השמע מהשרת
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);
            if (!result) return NotFound();
            return Ok();
        }

        /// <summary>
        /// מעלה שיר חדש עם ניתוח AI - רק למנהלים.
        /// הפעולה:
        /// 1. מאמתת את הקובץ והקלט
        /// 2. בודקת כפילות לפי שם קובץ
        /// 3. שומרת את הקובץ על השרת
        /// 4. מתמללת ומנתחת עם AI
        /// 5. בודקת כפילות לפי שם שחילץ ה-AI
        /// 6. שומרת את השיר ב-DB
        /// 7. מעדכנת המלצות לכל המשתמשים ברקע
        /// </summary>
        [HttpPost("upload")]
        [Authorize(Roles = "Admin")] // רק מנהל יכול להעלות שירים
        public async Task<IActionResult> UploadSong(IFormFile audioFile, [FromForm] string artistName)
        {
            // ולידציות על הקלט
            if (audioFile == null || audioFile.Length == 0)
                return BadRequest("לא הועלה קובץ");

            if (string.IsNullOrWhiteSpace(artistName))
                return BadRequest("שם הזמר הוא שדה חובה");

            // בדיקת סוג קובץ מורשה
            var allowedExtensions = new[] { ".mp3", ".wav", ".m4a", ".ogg" };
            var extension = Path.GetExtension(audioFile.FileName).ToLower();
            if (!allowedExtensions.Contains(extension))
                return BadRequest("סוג קובץ לא נתמך. יש להעלות mp3, wav, m4a או ogg");

            // בדיקת כפילות ראשונה - לפי שם קובץ וזמר (לפני AI)
            var existingSongs = _service.GetAll();
            var duplicate = existingSongs.Any(s =>
                s.ArtistName.Equals(artistName, StringComparison.OrdinalIgnoreCase) &&
                s.Title.Equals(Path.GetFileNameWithoutExtension(audioFile.FileName), StringComparison.OrdinalIgnoreCase));

            if (duplicate)
                return BadRequest("שיר עם שם זה של אותו זמר כבר קיים במאגר");

            // שמירת הקובץ בתיקיית wwwroot/audio
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "audio");
            Directory.CreateDirectory(uploadsFolder);
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(audioFile.FileName);
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await audioFile.CopyToAsync(stream);
            }

            var audioUrl = $"http://localhost:5219/audio/{fileName}";

            // ניתוח השיר עם AI
            var result = await _aiService.AnalyzeSongMetadata(filePath);

            // בדיקה שהניתוח הצליח
            if (result.Title == "שגיאה בניתוח" || string.IsNullOrWhiteSpace(result.Title))
            {
                System.IO.File.Delete(filePath); // מחיקת הקובץ אם הניתוח נכשל
                return BadRequest("הניתוח נכשל - בדוק את חיבור האינטרנט ונסה שוב");
            }

            // בדיקת כפילות שנייה - לפי שם שחילץ ה-AI
            var duplicateByTitle = existingSongs.Any(s =>
                s.ArtistName.Equals(artistName, StringComparison.OrdinalIgnoreCase) &&
                s.Title.Equals(result.Title, StringComparison.OrdinalIgnoreCase));

            if (duplicateByTitle)
            {
                System.IO.File.Delete(filePath);
                return BadRequest($"השיר '{result.Title}' של {artistName} כבר קיים במאגר");
            }

            // יצירת השיר ושמירה ב-DB
            var song = new Song
            {
                Title = result.Title,
                ArtistName = artistName,
                Genre = result.Genre,
                LyricsSummary = result.Summary,
                AudioUrl = audioUrl,
                ReleaseDate = DateTime.Now
            };

            var dto = await _service.AddAsync(song);

            // עדכון המלצות לכל המשתמשים ברקע - לא חוסם את התשובה
            _ = Task.Run(async () =>
            {
                await _recommendationEngine.UpdateRecommendationsForAllUsers(dto.SongId);
            });

            return Ok(dto);
        }
    }
}