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
    }
}
