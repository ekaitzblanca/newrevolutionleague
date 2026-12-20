using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.DivisionTeams;
using NewRevolutionLeague.Features.Schedule;
using NewRevolutionLeague.Features.Members;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Standings;
using NewRevolutionLeague.Features.Teams;
using NewRevolutionLeague.Infrastructure;
using NewRevolutionLeague.Models;

var builder = WebApplication.CreateBuilder(args);

TypeAdapterConfig.GlobalSettings.Apply(new DivisionMappings());

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApiDocument(options => options.Title = "New Revolution League API");
builder.Services.AddCors(options =>
    options.AddPolicy(
        "Frontend",
        policy => policy
            .WithOrigins("https://ekaitzblanca.github.io", "http://localhost:4200")
            .WithMethods("GET")));

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("NewRevolutionLeagueDB")
        ));

builder.Services.AddScoped<IMemberService, MemberService>();
builder.Services.AddScoped<ITeamService, TeamService>();
builder.Services.AddScoped<ISeasonService, SeasonService>();
builder.Services.AddScoped<IDivisionTeamService, DivisionTeamService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IStandingsService, StandingsService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseOpenApi();
app.UseSwaggerUi();
app.MapControllers();

app.Run();
