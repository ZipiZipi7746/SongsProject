using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SongsProject.Data;
using SongsProject.Repositories;
using SongsProject.Services;
using System.Text;

// נקודת הכניסה הראשית של האפליקציה
var builder = WebApplication.CreateBuilder(args);

// הגדרת תיקיית הקבצים הסטטיים (קבצי שמע)
builder.WebHost.UseWebRoot(Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"));

// חיבור למסד הנתונים - SQL Server
builder.Services.AddDbContext<SongsDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// הגדרת JWT Authentication - אימות משתמשים עם טוקן
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,           // בדיקת מקור הטוקן
            ValidateAudience = true,          // בדיקת יעד הטוקן
            ValidateLifetime = true,          // בדיקת תוקף הטוקן
            ValidateIssuerSigningKey = true,  // בדיקת חתימת הטוקן
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });

// הגדרת CORS - מאפשר ל-React לתקשר עם השרת
// בלי זה הדפדפן חוסם בקשות בין פורטים שונים
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// רישום כל ה-Repositories וה-Services דרך Dependency Injection
builder.Services.AddRepositories();
builder.Services.AddServices();
builder.Services.AddScoped<AIService>();

// Cache בזיכרון - לשמירת המלצות ומניעת קריאות מיותרות ל-AI
builder.Services.AddMemoryCache();

var app = builder.Build();

// סדר ה-Middleware חשוב!
app.UseCors("AllowReact");      // 1. CORS - חייב להיות ראשון
app.UseStaticFiles();            // 2. קבצים סטטיים (קבצי שמע)
app.UseAuthentication();         // 3. אימות - מי המשתמש?
app.UseAuthorization();          // 4. הרשאות - מה מותר לו?
app.MapControllers();            // 5. ניתוב לControllers
app.Run();