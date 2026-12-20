using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Models;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<Member> members { get; set; }
    public DbSet<Team> teams { get; set; }
    public DbSet<Season> seasons { get; set; }
    public DbSet<Division> divisions { get; set; }
    public DbSet<DivisionTeam> division_teams { get; set; }
    public DbSet<DivisionTeamRoster> division_team_roster { get; set; }
    public DbSet<Matchday> matchdays { get; set; }
    public DbSet<Match> matches { get; set; }
    public DbSet<MatchGame> match_games { get; set; }
    public DbSet<GamePlayer> game_players { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Member>(entity =>
        {
            entity.HasKey(e => e.id_member);

            entity.Property(e => e.id_member).HasDefaultValueSql("gen_random_uuid()");
        });

        modelBuilder.Entity<Team>(entity =>
        {
            entity.HasKey(e => e.id_team);

            entity.Property(e => e.id_team).HasDefaultValueSql("gen_random_uuid()");
        });

        modelBuilder.Entity<Season>(entity =>
        {
            entity.HasKey(e => e.id_season);

            entity.Property(e => e.id_season).HasDefaultValueSql("gen_random_uuid()");
        });

        modelBuilder.Entity<Division>(entity =>
        {
            entity.HasKey(e => e.id_division);
            entity.Property(e => e.id_division).HasDefaultValueSql("gen_random_uuid()");
            entity.HasOne(e => e.season)
                .WithMany(e => e.divisions)
                .HasForeignKey(e => e.id_season)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<DivisionTeam>(entity =>
        {
            entity.HasKey(e => new { e.id_division, e.id_team });

            entity.HasOne(e => e.division)
                .WithMany(e => e.division_teams)
                .HasForeignKey(e => e.id_division)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.team)
                .WithMany(e => e.division_teams)
                .HasForeignKey(e => e.id_team)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.manager_member)
                .WithMany(e => e.managed_division_teams)
                .HasForeignKey(e => e.manager)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.coach_member)
                .WithMany(e => e.coached_division_teams)
                .HasForeignKey(e => e.coach)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<DivisionTeamRoster>(entity =>
        {
            entity.HasKey(e => new { e.id_division, e.id_team, e.id_member });

            entity.HasOne(e => e.division_team)
                .WithMany(e => e.division_team_roster)
                .HasForeignKey(e => new { e.id_division, e.id_team })
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.member)
                .WithMany(e => e.division_team_roster)
                .HasForeignKey(e => e.id_member)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<Matchday>(entity =>
        {
            entity.HasKey(e => e.id_matchday);
            entity.Property(e => e.id_matchday).HasDefaultValueSql("gen_random_uuid()");

            entity.HasOne(e => e.division)
                .WithMany(e => e.matchdays)
                .HasForeignKey(e => e.id_division)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<Match>(entity =>
        {
            entity.HasKey(e => e.id_match);
            entity.Property(e => e.id_match).HasDefaultValueSql("gen_random_uuid()");
            entity.Property(e => e.status).HasConversion<string>();
            entity.Property(e => e.forfeit_winner).HasConversion<string>();

            entity.HasOne(e => e.matchday)
                .WithMany(e => e.matches)
                .HasForeignKey(e => e.id_matchday)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.team_home)
                .WithMany(e => e.home_matches)
                .HasForeignKey(e => e.id_team_home)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.team_away)
                .WithMany(e => e.away_matches)
                .HasForeignKey(e => e.id_team_away)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<MatchGame>(entity =>
        {
            entity.HasKey(e => e.id_match_game);
            entity.Property(e => e.id_match_game).HasDefaultValueSql("gen_random_uuid()");

            entity.HasOne(e => e.match)
                .WithMany(e => e.match_games)
                .HasForeignKey(e => e.id_match)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });

        modelBuilder.Entity<GamePlayer>(entity =>
        {
            entity.HasKey(e => new { e.id_match_game, e.id_member });
            entity.Property(e => e.side).HasConversion<string>();

            entity.HasOne(e => e.match_game)
                .WithMany(e => e.game_players)
                .HasForeignKey(e => e.id_match_game)
                .OnDelete(DeleteBehavior.ClientNoAction);

            entity.HasOne(e => e.member)
                .WithMany(e => e.game_players)
                .HasForeignKey(e => e.id_member)
                .OnDelete(DeleteBehavior.ClientNoAction);
        });
    }
}
