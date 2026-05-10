using Microsoft.AspNetCore.Mvc;
using SongsProject.Models;
using SongsProject.Services.Interfaces;

namespace SongsProject.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TagsController : ControllerBase
    {
        private readonly ITagService _service;
        public TagsController(ITagService service) { _service = service; }

        [HttpGet]
        public IActionResult GetAll() => Ok(_service.GetAll());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            if (id <= 0) return BadRequest("מזהה תגית לא תקין");
            var tag = await _service.GetByIdAsync(id);
            if (tag == null) return NotFound("תגית לא נמצאה");
            return Ok(tag);
        }

        [HttpPost]
        public async Task<IActionResult> Add(Tag tag)
        {
            if (string.IsNullOrWhiteSpace(tag.TagName) || tag.TagName.Length < 2)
                return BadRequest("שם תגית חייב להכיל לפחות 2 תווים");
            return Ok(await _service.AddAsync(tag));
        }

        [HttpPatch("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Dictionary<string, object> fields)
        {
            if (id <= 0) return BadRequest("מזהה תגית לא תקין");
            if (fields == null || fields.Count == 0) return BadRequest("לא הוזנו שדות לעדכון");
            var result = await _service.UpdateAsync(id, fields);
            if (result == null) return NotFound("תגית לא נמצאה");
            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (id <= 0) return BadRequest("מזהה תגית לא תקין");
            var result = await _service.DeleteAsync(id);
            if (!result) return NotFound("תגית לא נמצאה");
            return Ok();
        }
    }
}