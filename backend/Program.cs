using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Members;
using NewRevolutionLeague.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApiDocument(options => options.Title = "New Revolution League API");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("NewRevolutionLeagueDB")
        ));

builder.Services.AddScoped<IMembersService, MembersService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseOpenApi();
app.UseSwaggerUi();
app.MapControllers();

app.Run();
