using Microsoft.EntityFrameworkCore;
using PipeManager.Models;

namespace PipeManager.Data
{
    public class PipeDbContext : DbContext
    {
        public PipeDbContext(DbContextOptions<PipeDbContext> options) : base(options)
        {
        }

        public DbSet<Pipe> Pipes { get; set; }
        public DbSet<SteelGrade> SteelGrades { get; set; }
        public DbSet<Package> Packages { get; set; }
        public DbSet<PackagePipe> PackagePipes { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Настройка отношений
            modelBuilder.Entity<Pipe>()
                .HasOne(p => p.SteelGrade)
                .WithMany(s => s.Pipes)
                .HasForeignKey(p => p.SteelGradeId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<PackagePipe>()
                .HasOne(pp => pp.Package)
                .WithMany(p => p.Pipes)
                .HasForeignKey(pp => pp.PackageId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PackagePipe>()
                .HasOne(pp => pp.Pipe)
                .WithMany(p => p.PackagePipes)
                .HasForeignKey(pp => pp.PipeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Уникальность номера трубы
            modelBuilder.Entity<Pipe>()
                .HasIndex(p => p.Number)
                .IsUnique();

            // Уникальность номера пакета
            modelBuilder.Entity<Package>()
                .HasIndex(p => p.Number)
                .IsUnique();
        }
    }
}


