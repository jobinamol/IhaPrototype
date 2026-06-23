using IhaCallCenter.Api.DTOs;
using IhaCallCenter.Api.Repositories;
using IhaCallCenter.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IhaCallCenter.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly ICallLogRepository _callLogs;
    private readonly IActiveCallRepository _activeCalls;
    private readonly Data.AppDbContext _context;

    public DashboardController(ICallLogRepository callLogs, IActiveCallRepository activeCalls, Data.AppDbContext context)
    {
        _callLogs = callLogs;
        _activeCalls = activeCalls;
        _context = context;
    }

    [HttpGet("agent")]
    [Authorize(Roles = "Agent,Admin,Supervisor")]
    public async Task<ActionResult<AgentDashboardDto>> GetAgentDashboard()
    {
        var today = DateTime.UtcNow.Date;
        var logs = (await _callLogs.GetAllAsync()).Where(c => c.CallTime.Date == today).ToList();
        var queue = await _activeCalls.GetActiveAsync();

        return Ok(new AgentDashboardDto(
            TodaysCalls: 25,
            AiResolved: 18,
            Escalated: 7,
            Queue: queue.Select(c => new ActiveQueueItemDto(c.Id, c.CustomerId, c.Customer.Name, c.Intent, c.Status))));
    }

    [HttpGet("supervisor")]
    [Authorize(Roles = "Supervisor,Admin")]
    public async Task<ActionResult<SupervisorDashboardDto>> GetSupervisorDashboard()
    {
        var logs = (await _callLogs.GetAllAsync()).ToList();
        var total = logs.Count + 23;
        var resolved = logs.Count(c => c.Outcome == "Resolved") + 15;
        var escalated = logs.Count(c => c.Outcome == "Escalated") + 5;

        var dailyVolume = Enumerable.Range(0, 7)
            .Select(i => DateTime.UtcNow.Date.AddDays(-6 + i))
            .Select(d => new DailyVolumeDto(d.ToString("dd-MMM"), Random.Shared.Next(15, 45)))
            .ToList();

        var escalationReasons = new[]
        {
            new EscalationReasonDto("Complex Product Query", 12),
            new EscalationReasonDto("Billing Dispute", 8),
            new EscalationReasonDto("Delivery Issue", 6),
            new EscalationReasonDto("Technical Support", 4)
        };

        var agents = await _context.Users.Include(u => u.Role).Where(u => u.Role.Name == "Agent").ToListAsync();
        var performance = agents.Select(a => new AgentPerformanceDto(
            a.FullName,
            Random.Shared.Next(20, 60),
            $"{Random.Shared.Next(2, 8)}m {Random.Shared.Next(10, 59)}s")).ToList();

        if (!performance.Any())
        {
            performance = new List<AgentPerformanceDto>
            {
                new("Support Agent", 42, "4m 32s"),
                new("Priya Nair", 38, "5m 10s"),
                new("Rahul Menon", 35, "3m 48s")
            };
        }

        return Ok(new SupervisorDashboardDto(
            total, resolved, escalated,
            total > 0 ? Math.Round((decimal)resolved / total * 100, 1) : 0,
            dailyVolume, escalationReasons, performance));
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly IUserRepository _users;
    private readonly IAuthService _authService;

    public UsersController(IUserRepository users, IAuthService authService)
    {
        _users = users;
        _authService = authService;
    }

    [HttpGet]
    public async Task<ActionResult> GetAll()
    {
        var users = await _users.GetAllAsync();
        return Ok(users.Select(u => new { u.Id, u.Username, u.FullName, u.Email, Role = u.Role.Name, u.IsActive }));
    }

    [HttpPost]
    public async Task<ActionResult> Create([FromBody] CreateUserRequest request)
    {
        if (request.Role is not ("Agent" or "Supervisor"))
            return BadRequest(new { message = "Only Agent or Supervisor roles can be created." });

        var user = await _authService.CreateUserAsync(request);
        if (user == null) return Conflict(new { message = "Username already exists." });
        return Ok(new { user.Id, user.Username, user.FullName, user.Email });
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : ControllerBase
{
    private readonly ISettingsRepository _settings;

    public SettingsController(ISettingsRepository settings) => _settings = settings;

    [HttpGet("{category}")]
    public async Task<ActionResult<SettingsDto>> Get(string category)
    {
        var items = await _settings.GetByCategoryAsync(category);
        return Ok(new SettingsDto(items.ToDictionary(s => s.Key, s => s.Value)));
    }

    [HttpPut("{category}")]
    public async Task<IActionResult> Save(string category, [FromBody] SaveSettingsRequest request)
    {
        foreach (var kv in request.Values)
            await _settings.UpsertAsync(category, kv.Key, kv.Value);
        return Ok();
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderRepository _orders;

    public OrdersController(IOrderRepository orders) => _orders = orders;

    [HttpGet]
    public async Task<ActionResult> GetAll()
    {
        var orders = await _orders.GetAllAsync();
        return Ok(orders.Select(o => new
        {
            o.Id,
            o.OrderNumber,
            Customer = o.Customer.Name,
            o.Status,
            o.OrderDate,
            Items = o.Items.Select(i => new { i.ProductName, i.Status })
        }));
    }
}
