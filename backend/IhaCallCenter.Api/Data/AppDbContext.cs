using IhaCallCenter.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IhaCallCenter.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<CallLog> CallLogs => Set<CallLog>();
    public DbSet<AgentNote> AgentNotes => Set<AgentNote>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();
    public DbSet<ActiveCall> ActiveCalls => Set<ActiveCall>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Role>(e =>
        {
            e.HasIndex(r => r.Name).IsUnique();
        });

        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Username).IsUnique();
            e.HasOne(u => u.Role).WithMany(r => r.Users).HasForeignKey(u => u.RoleId);
        });

        modelBuilder.Entity<Customer>(e =>
        {
            e.HasIndex(c => c.Phone).IsUnique();
        });

        modelBuilder.Entity<Order>(e =>
        {
            e.HasIndex(o => o.OrderNumber).IsUnique();
            e.HasOne(o => o.Customer).WithMany(c => c.Orders).HasForeignKey(o => o.CustomerId);
        });

        modelBuilder.Entity<OrderItem>(e =>
        {
            e.HasOne(i => i.Order).WithMany(o => o.Items).HasForeignKey(i => i.OrderId);
        });

        modelBuilder.Entity<CallLog>(e =>
        {
            e.HasOne(c => c.Customer).WithMany(cu => cu.CallLogs).HasForeignKey(c => c.CustomerId);
            e.HasOne(c => c.Agent).WithMany(u => u.CallLogs).HasForeignKey(c => c.AgentId);
        });

        modelBuilder.Entity<AgentNote>(e =>
        {
            e.HasOne(n => n.Customer).WithMany(c => c.AgentNotes).HasForeignKey(n => n.CustomerId);
            e.HasOne(n => n.Agent).WithMany(u => u.AgentNotes).HasForeignKey(n => n.AgentId);
        });

        modelBuilder.Entity<SystemSetting>(e =>
        {
            e.HasIndex(s => new { s.Category, s.Key }).IsUnique();
        });

        modelBuilder.Entity<ActiveCall>(e =>
        {
            e.HasOne(a => a.Customer).WithMany().HasForeignKey(a => a.CustomerId);
        });
    }
}
