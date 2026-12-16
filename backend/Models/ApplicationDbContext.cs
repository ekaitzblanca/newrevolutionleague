using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Models;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<Member> members { get; set; }
    public DbSet<Team> teams { get; set; }
    public DbSet<Season> seasons { get; set; }
    public DbSet<Division> divisions { get; set; }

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
    }
}
