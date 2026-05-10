using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using SongsProject.Models;
using SongsProject.Repositories.Interfaces;

namespace SongsProject.Api.Controllers
{
    /// <summary>
    /// Controller לאימות משתמשים - מטפל בהרשמה והתחברות
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _userRepo;
        private readonly IConfiguration _config;

        public AuthController(IUserRepository userRepo, IConfiguration config)
        {
            _userRepo = userRepo;
            _config = config;
        }

        /// <summary>
        /// רושם משתמש חדש במערכת.
        /// מאמת את הקלט, בודק שהמייל לא קיים, ומצפין את הסיסמה לפני השמירה.
        /// </summary>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            // ולידציות על הקלט
            if (string.IsNullOrWhiteSpace(request.Username) || request.Username.Length < 2)
                return BadRequest("שם משתמש חייב להכיל לפחות 2 תווים");

            if (string.IsNullOrWhiteSpace(request.Email) || !request.Email.Contains("@"))
                return BadRequest("כתובת אימייל לא תקינה");

            // בדיקה שהמייל לא קיים כבר
            var existing = _userRepo.GetAll().FirstOrDefault(u => u.Email == request.Email);
            if (existing != null)
                return BadRequest("המייל כבר קיים במערכת");

            var user = new Users
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = HashPassword(request.Password), // הצפנת הסיסמה
                Role = "User", // כל משתמש חדש הוא User רגיל
                CreatedAt = DateTime.Now
            };

            await _userRepo.AddAsync(user);
            return Ok(new { message = "נרשמת בהצלחה!" });
        }

        /// <summary>
        /// מתחבר משתמש קיים ומחזיר JWT Token.
        /// הטוקן מכיל את פרטי המשתמש ותפקידו ותקף ל-7 ימים.
        /// </summary>
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            // מציאת המשתמש לפי אימייל ואימות סיסמה
            var user = _userRepo.GetAll().FirstOrDefault(u => u.Email == request.Email);
            if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
                return Unauthorized("אימייל או סיסמה שגויים");

            // יצירת JWT Token ושליחתו ללקוח
            var token = GenerateToken(user);
            return Ok(new { token, role = user.Role, username = user.Username, userId = user.UserId });
        }

        /// <summary>
        /// יוצר JWT Token עבור משתמש.
        /// הטוקן מכיל: מזהה, אימייל, תפקיד ושם משתמש.
        /// תקף ל-7 ימים וחתום עם מפתח סודי.
        /// </summary>
        private string GenerateToken(Users user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // Claims - המידע שנשמר בתוך הטוקן
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim(ClaimTypes.Name, user.Username)
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddDays(7), // תוקף הטוקן
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        /// <summary>
        /// מצפין סיסמה באמצעות SHA256
        /// </summary>
        private string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(bytes);
        }

        /// <summary>
        /// מאמת סיסמה מול הסיסמה המוצפנת שב-DB
        /// </summary>
        private bool VerifyPassword(string password, string hash)
        {
            return HashPassword(password) == hash;
        }
    }

    /// <summary>
    /// מודל בקשת הרשמה
    /// </summary>
    public class RegisterRequest
    {
        public string Username { get; set; } = "";
        public string Email { get; set; } = "";
        public string Password { get; set; } = "";
    }

    /// <summary>
    /// מודל בקשת התחברות
    /// </summary>
    public class LoginRequest
    {
        public string Email { get; set; } = "";
        public string Password { get; set; } = "";
    }
}