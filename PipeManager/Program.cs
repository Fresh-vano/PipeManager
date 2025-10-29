using Microsoft.EntityFrameworkCore;
using PipeManager.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<PipeDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:3000", "http://localhost")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowReactApp");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Serve static files for React app
app.UseStaticFiles();

// Serve React app for all non-api routes
app.Use(async (context, next) =>
{
    if (!context.Request.Path.Value.StartsWith("/api"))
    {
        var indexPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "index.html");
        if (File.Exists(indexPath))
        {
            context.Response.ContentType = "text/html";
            await context.Response.SendFileAsync(indexPath);
            return;
        }
    }
    await next();
});

// Initialize database
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<PipeDbContext>();
    context.Database.EnsureCreated();
    
    // Seed initial data
    if (!context.SteelGrades.Any())
    {
        context.SteelGrades.AddRange(
            new PipeManager.Models.SteelGrade { Name = "Ст3" },
            new PipeManager.Models.SteelGrade { Name = "20Г" },
            new PipeManager.Models.SteelGrade { Name = "09Г2С" },
            new PipeManager.Models.SteelGrade { Name = "10Г2ФБ" }
        );
        context.SaveChanges();
    }
}

app.Run();
