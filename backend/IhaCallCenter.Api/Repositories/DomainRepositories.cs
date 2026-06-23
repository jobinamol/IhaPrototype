using IhaCallCenter.Api.Data;
using IhaCallCenter.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IhaCallCenter.Api.Repositories;

public interface ICustomerRepository
{
    Task<IEnumerable<Customer>> GetAllWithDetailsAsync();
    Task<Customer?> GetByIdWithDetailsAsync(int id);
    Task<Customer?> GetByPhoneAsync(string phone);
}

public class CustomerRepository : ICustomerRepository
{
    private readonly AppDbContext _context;

    public CustomerRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Customer>> GetAllWithDetailsAsync() =>
        await _context.Customers
            .Include(c => c.Orders).ThenInclude(o => o.Items)
            .Include(c => c.CallLogs).ThenInclude(cl => cl.Agent)
            .Include(c => c.AgentNotes).ThenInclude(n => n.Agent)
            .OrderBy(c => c.Name)
            .ToListAsync();

    public async Task<Customer?> GetByIdWithDetailsAsync(int id) =>
        await _context.Customers
            .Include(c => c.Orders).ThenInclude(o => o.Items)
            .Include(c => c.CallLogs).ThenInclude(cl => cl.Agent)
            .Include(c => c.AgentNotes).ThenInclude(n => n.Agent)
            .FirstOrDefaultAsync(c => c.Id == id);

    public async Task<Customer?> GetByPhoneAsync(string phone) =>
        await _context.Customers
            .Include(c => c.Orders.OrderByDescending(o => o.OrderDate).Take(1))
            .FirstOrDefaultAsync(c => c.Phone == phone);
}

public interface ICallLogRepository
{
    Task<IEnumerable<CallLog>> GetAllAsync();
    Task<IEnumerable<CallLog>> GetByCustomerIdAsync(int customerId);
    Task<CallLog?> GetByIdAsync(int id);
    Task AddAsync(CallLog callLog);
    Task SaveChangesAsync();
}

public class CallLogRepository : ICallLogRepository
{
    private readonly AppDbContext _context;

    public CallLogRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<CallLog>> GetAllAsync() =>
        await _context.CallLogs
            .Include(c => c.Customer)
            .Include(c => c.Agent)
            .OrderByDescending(c => c.CallTime)
            .ToListAsync();

    public async Task<IEnumerable<CallLog>> GetByCustomerIdAsync(int customerId) =>
        await _context.CallLogs
            .Include(c => c.Agent)
            .Where(c => c.CustomerId == customerId)
            .OrderByDescending(c => c.CallTime)
            .ToListAsync();

    public async Task<CallLog?> GetByIdAsync(int id) =>
        await _context.CallLogs
            .Include(c => c.Customer)
            .Include(c => c.Agent)
            .FirstOrDefaultAsync(c => c.Id == id);

    public async Task AddAsync(CallLog callLog) => await _context.CallLogs.AddAsync(callLog);
    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
}

public interface IUserRepository
{
    Task<IEnumerable<User>> GetAllAsync();
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByIdAsync(int id);
    Task AddAsync(User user);
    Task SaveChangesAsync();
}

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<User>> GetAllAsync() =>
        await _context.Users.Include(u => u.Role).OrderBy(u => u.Username).ToListAsync();

    public async Task<User?> GetByUsernameAsync(string username) =>
        await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Username == username);

    public async Task<User?> GetByIdAsync(int id) =>
        await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == id);

    public async Task AddAsync(User user) => await _context.Users.AddAsync(user);
    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
}

public interface IOrderRepository
{
    Task<IEnumerable<Order>> GetAllAsync();
    Task<IEnumerable<Order>> GetByCustomerIdAsync(int customerId);
}

public class OrderRepository : IOrderRepository
{
    private readonly AppDbContext _context;

    public OrderRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Order>> GetAllAsync() =>
        await _context.Orders.Include(o => o.Customer).Include(o => o.Items).OrderByDescending(o => o.OrderDate).ToListAsync();

    public async Task<IEnumerable<Order>> GetByCustomerIdAsync(int customerId) =>
        await _context.Orders.Include(o => o.Items).Where(o => o.CustomerId == customerId).OrderByDescending(o => o.OrderDate).ToListAsync();
}

public interface ISettingsRepository
{
    Task<IEnumerable<SystemSetting>> GetByCategoryAsync(string category);
    Task UpsertAsync(string category, string key, string value);
}

public class SettingsRepository : ISettingsRepository
{
    private readonly AppDbContext _context;

    public SettingsRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<SystemSetting>> GetByCategoryAsync(string category) =>
        await _context.SystemSettings.Where(s => s.Category == category).ToListAsync();

    public async Task UpsertAsync(string category, string key, string value)
    {
        var setting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Category == category && s.Key == key);
        if (setting == null)
        {
            await _context.SystemSettings.AddAsync(new SystemSetting { Category = category, Key = key, Value = value });
        }
        else
        {
            setting.Value = value;
        }
        await _context.SaveChangesAsync();
    }
}

public interface IActiveCallRepository
{
    Task<IEnumerable<ActiveCall>> GetActiveAsync();
    Task<ActiveCall?> GetByIdAsync(int id);
    Task AddAsync(ActiveCall call);
    Task SaveChangesAsync();
    void Remove(ActiveCall call);
}

public class ActiveCallRepository : IActiveCallRepository
{
    private readonly AppDbContext _context;

    public ActiveCallRepository(AppDbContext context) => _context = context;

    public async Task<IEnumerable<ActiveCall>> GetActiveAsync() =>
        await _context.ActiveCalls.Include(a => a.Customer).OrderByDescending(a => a.CreatedAt).ToListAsync();

    public async Task<ActiveCall?> GetByIdAsync(int id) =>
        await _context.ActiveCalls.Include(a => a.Customer).FirstOrDefaultAsync(a => a.Id == id);

    public async Task AddAsync(ActiveCall call) => await _context.ActiveCalls.AddAsync(call);
    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    public void Remove(ActiveCall call) => _context.ActiveCalls.Remove(call);
}
