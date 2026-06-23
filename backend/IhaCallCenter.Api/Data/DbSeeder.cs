using IhaCallCenter.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IhaCallCenter.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (await context.Roles.AnyAsync()) return;

        var roles = new[]
        {
            new Role { Id = 1, Name = RoleNames.Admin },
            new Role { Id = 2, Name = RoleNames.Supervisor },
            new Role { Id = 3, Name = RoleNames.Agent }
        };
        context.Roles.AddRange(roles);

        var users = new[]
        {
            new User { Id = 1, Username = "admin", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"), FullName = "System Admin", Email = "admin@iha.com", RoleId = 1 },
            new User { Id = 2, Username = "supervisor", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Supervisor@123"), FullName = "Call Supervisor", Email = "supervisor@iha.com", RoleId = 2 },
            new User { Id = 3, Username = "agent", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Agent@123"), FullName = "Support Agent", Email = "agent@iha.com", RoleId = 3 }
        };
        context.Users.AddRange(users);

        await context.SaveChangesAsync();

        var customers = new[]
        {
            new Customer { Id = 1, Name = "Arun Kumar", Phone = "9876543210", Email = "arun@gmail.com", Language = "Malayalam" },
            new Customer { Id = 2, Name = "Anu Joseph", Phone = "9895001122", Email = "anu@gmail.com", Language = "English" }
        };
        context.Customers.AddRange(customers);

        var orders = new[]
        {
            new Order { Id = 1, OrderNumber = "1001", CustomerId = 1, Status = "Delivered", OrderDate = new DateTime(2026, 6, 10, 0, 0, 0, DateTimeKind.Utc) },
            new Order { Id = 2, OrderNumber = "1002", CustomerId = 1, Status = "In Transit", OrderDate = new DateTime(2026, 6, 15, 0, 0, 0, DateTimeKind.Utc) },
            new Order { Id = 3, OrderNumber = "1003", CustomerId = 2, Status = "Processing", OrderDate = new DateTime(2026, 6, 17, 0, 0, 0, DateTimeKind.Utc) }
        };
        context.Orders.AddRange(orders);

        var items = new[]
        {
            new OrderItem { OrderId = 2, ProductName = "Kurta", Status = "Delivered" },
            new OrderItem { OrderId = 2, ProductName = "Saree", Status = "Pending" }
        };
        context.OrderItems.AddRange(items);

        var callLogs = new[]
        {
            new CallLog { CustomerId = 1, AgentId = 3, CallTime = new DateTime(2026, 6, 18, 10, 30, 0, DateTimeKind.Utc), DurationSeconds = 240, Intent = "Delivery Status", Outcome = "Resolved", AgentNotes = "Customer informed about delivery timeline." },
            new CallLog { CustomerId = 2, AgentId = 3, CallTime = new DateTime(2026, 6, 17, 14, 15, 0, DateTimeKind.Utc), DurationSeconds = 360, Intent = "Product Information", Outcome = "Escalated", AgentNotes = "Escalated to product specialist." }
        };
        context.CallLogs.AddRange(callLogs);

        var activeCalls = new[]
        {
            new ActiveCall { CustomerId = 1, Phone = "9876543210", Intent = "Order Status", Status = "Live", CustomerQuestion = "Where is my order?", AiSummary = "Customer inquiring about order #1002 delivery status." },
            new ActiveCall { CustomerId = 2, Phone = "9895001122", Intent = "Product Query", Status = "Waiting", CustomerQuestion = "What fabric is used in the saree?", AiSummary = "Customer asking about product specifications." }
        };
        context.ActiveCalls.AddRange(activeCalls);

        var settings = new[]
        {
            new SystemSetting { Category = "Shopify", Key = "StoreUrl", Value = "https://iha-demo.myshopify.com" },
            new SystemSetting { Category = "Shopify", Key = "AccessToken", Value = "shpat_demo_token_12345" },
            new SystemSetting { Category = "Xtend", Key = "ApiUrl", Value = "https://api.xtend.iha.com/v1" },
            new SystemSetting { Category = "Xtend", Key = "SipDetails", Value = "sip:iha-callcenter@pbx.iha.com" },
            new SystemSetting { Category = "AI", Key = "SupportedLanguages", Value = "Malayalam,English" }
        };
        context.SystemSettings.AddRange(settings);

        await context.SaveChangesAsync();
    }
}
