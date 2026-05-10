using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
using SongsProject.Models;
using SongsProject.Services.Interfaces;

namespace SongsProject.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ListeningHistoryController : ControllerBase
    {
        private readonly IListeningHistoryService _service;
        private readonly IMemoryCache _cache;

        public ListeningHistoryController(IListeningHistoryService service, IMemoryCache cache)
        {
            _service = service;
            _cache = cache;
        }

        [HttpGet]
        public IActionResult GetAll() => Ok(_service.GetAll());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            if (id <= 0) return BadRequest("מזהה לא תקין");
            var history = await _service.GetByIdAsync(id);
            if (history == null) return NotFound("רשומה לא נמצאה");
            return Ok(history);
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] ListeningHistoryRequest request)
        {
            if (request.SongId <= 0) return BadRequest("מזהה שיר לא תקין");
            if (request.UserId <= 0) return BadRequest("מזהה משתמש לא תקין");
            if (request.Duration < 0) return BadRequest("משך האזנה לא תקין");

            var history = new ListeningHistory
            {
                SongId = request.SongId,
                UserId = request.UserId,
                ListenDate = DateTime.Now,
                Duration = request.Duration
            };

            var result = await _service.AddAsync(history);

            // ניקוי cache כדי שההמלצות יתעדכנו
            _cache.Remove($"recommendations_{request.UserId}");
            _cache.Remove($"timebased_{request.UserId}");

            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0) return BadRequest("מזהה לא תקין");
            var result = await _service.DeleteAsync(id);
            if (!result) return NotFound("רשומה לא נמצאה");
            return Ok();
        }
    }

    public class ListeningHistoryRequest
    {
        public int SongId { get; set; }
        public int UserId { get; set; }
        public int Duration { get; set; }
    }
}