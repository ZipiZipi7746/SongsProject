using Microsoft.AspNetCore.Mvc;
using SongsProject.Models;
using SongsProject.Services.Interfaces;

namespace SongsProject.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _service;
        public UsersController(IUserService service) { _service = service; }

        [HttpGet]
        public IActionResult GetAll() => Ok(_service.GetAll());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            if (id <= 0) return BadRequest("מזהה משתמש לא תקין");
            var user = await _service.GetByIdAsync(id);
            if (user == null) return NotFound("משתמש לא נמצא");
            return Ok(user);
        }

        [HttpPost]
        public async Task<IActionResult> Add(Users user)
        {
            if (string.IsNullOrWhiteSpace(user.Username) || user.Username.Length < 2)
                return BadRequest("שם משתמש חייב להכיל לפחות 2 תווים");
            if (string.IsNullOrWhiteSpace(user.Email) || !user.Email.Contains("@"))
                return BadRequest("כתובת אימייל לא תקינה");
            return Ok(await _service.AddAsync(user));
        }

        [HttpPatch("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Dictionary<string, object> fields)
        {
            if (id <= 0) return BadRequest("מזהה משתמש לא תקין");
            if (fields == null || fields.Count == 0) return BadRequest("לא הוזנו שדות לעדכון");
            var result = await _service.UpdateAsync(id, fields);
            if (result == null) return NotFound("משתמש לא נמצא");
            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0) return BadRequest("מזהה משתמש לא תקין");
            var result = await _service.DeleteAsync(id);
            if (!result) return NotFound("משתמש לא נמצא");
            return Ok();
        }
    }
}