using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Divisions;
using NewRevolutionLeague.Features.Members;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Teams;
using NewRevolutionLeague.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApiDocument(options => options.Title = "New Revolution League API");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("NewRevolutionLeagueDB")
        ));

builder.Services.AddScoped<IMemberService, MemberService>();
builder.Services.AddScoped<ITeamService, TeamService>();
builder.Services.AddScoped<ISeasonService, SeasonService>();
builder.Services.AddScoped<IDivisionService, DivisionService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseOpenApi();
app.UseSwaggerUi();
app.MapControllers();

app.Run();
