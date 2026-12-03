using TireShop.Services;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSingleton<TireService>();

var app = builder.Build();

var frontendPath = Path.GetFullPath(
    Path.Combine(app.Environment.ContentRootPath, "../Frontend")
);

var fileProvider = new PhysicalFileProvider(frontendPath);

app.UseDefaultFiles(new DefaultFilesOptions
{
    FileProvider = fileProvider
});

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = fileProvider
});

app.MapControllers();

app.Run("http://localhost:5080");