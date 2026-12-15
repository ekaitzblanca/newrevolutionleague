using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Models;

public sealed class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : DbContext(options)
{
    public DbSet<Member> members { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Member>(entity =>
        {
            entity.ToTable("members", "public");
            entity.HasKey(e => e.id_member);
            entity.Property(e => e.id_member).HasDefaultValueSql("gen_random_uuid()");
        });
    }
}
