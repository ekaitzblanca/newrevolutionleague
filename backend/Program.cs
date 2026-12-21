using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Schedule;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Standings;
using NewRevolutionLeague.Infrastructure;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Features.Admin.Teams;
using NewRevolutionLeague.Features.Admin.Members;
using NewRevolutionLeague.Features.Admin.Divisions;
using NewRevolutionLeague.Features.Admin.GamePlayers;
using NewRevolutionLeague.Features.Admin.Matchdays;
using NewRevolutionLeague.Features.Admin.MatchGames;
using NewRevolutionLeague.Features.Admin.Matches;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters;
using NewRevolutionLeague.Features.Public.DivisionTeams;
using AdminDivisionTeams = NewRevolutionLeague.Features.Admin.DivisionTeams;
using AdminSeasons = NewRevolutionLeague.Features.Admin.Seasons;

var builder = WebApplication.CreateBuilder(args);

TypeAdapterConfig.GlobalSettings.Apply(new DivisionMappings());

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApiDocument(options => options.Title = "New Revolution League API");
const string adminOrigin = "http://localhost:4201";
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "Frontend",
        policy => policy
            .WithOrigins("https://ekaitzblanca.github.io", "http://localhost:4200")
            .WithMethods("GET"));
    options.AddPolicy(
        "LocalAdmin",
        policy => policy
            .WithOrigins(adminOrigin)
            .WithMethods("GET", "POST", "PUT", "DELETE")
            .WithHeaders("Content-Type"));
});

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("NewRevolutionLeagueDB")
        ));

builder.Services.AddScoped<IMemberService, MemberService>();
builder.Services.AddScoped<ITeamService, TeamService>();
builder.Services.AddScoped<ISeasonService, SeasonService>();
builder.Services.AddScoped<AdminSeasons.ISeasonService, AdminSeasons.SeasonService>();
builder.Services.AddScoped<IDivisionService, DivisionService>();
builder.Services.AddScoped<IDivisionTeamService, DivisionTeamService>();
builder.Services.AddScoped<AdminDivisionTeams.IDivisionTeamService, AdminDivisionTeams.DivisionTeamService>();
builder.Services.AddScoped<IDivisionTeamRosterService, DivisionTeamRosterService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IMatchdayService, MatchdayService>();
builder.Services.AddScoped<IMatchGameService, MatchGameService>();
builder.Services.AddScoped<IGamePlayerService, GamePlayerService>();
builder.Services.AddScoped<IMatchService, MatchService>();
builder.Services.AddScoped<IStandingsService, StandingsService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseWhen(
    context => context.Request.Headers.Origin == adminOrigin,
    branch => branch.UseCors("LocalAdmin"));
app.UseCors("Frontend");
app.UseOpenApi();
app.UseSwaggerUi();
app.MapControllers();

app.Run();
