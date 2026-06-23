using IhaCallCenter.Api.DTOs;
using IhaCallCenter.Api.Models;
using IhaCallCenter.Api.Repositories;
using IhaCallCenter.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace IhaCallCenter.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CallLogsController : ControllerBase
{
    private readonly ICallLogRepository _callLogs;
    private readonly ICustomerRepository _customers;
    private readonly IActiveCallRepository _activeCalls;
    private readonly Data.AppDbContext _context;

    public CallLogsController(
        ICallLogRepository callLogs,
        ICustomerRepository customers,
        IActiveCallRepository activeCalls,
        Data.AppDbContext context)
    {
        _callLogs = callLogs;
        _customers = customers;
        _activeCalls = activeCalls;
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CallLogDto>>> GetAll()
    {
        var logs = await _callLogs.GetAllAsync();
        return Ok(logs.Select(c => c.ToDto()));
    }

    [HttpGet("customer/{customerId:int}")]
    public async Task<ActionResult<IEnumerable<CallLogDto>>> GetByCustomer(int customerId)
    {
        var logs = await _callLogs.GetByCustomerIdAsync(customerId);
        return Ok(logs.Select(c => c.ToDto()));
    }

    [HttpPost]
    [Authorize(Roles = "Agent,Admin,Supervisor")]
    public async Task<ActionResult<CallLogDto>> Save([FromBody] SaveCallRequest request)
    {
        var agentId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var customer = await _customers.GetByIdWithDetailsAsync(request.CustomerId);
        if (customer == null) return NotFound();

        var callLog = new CallLog
        {
            CustomerId = request.CustomerId,
            AgentId = agentId,
            CallTime = DateTime.UtcNow,
            DurationSeconds = request.DurationSeconds,
            Intent = request.Intent,
            Outcome = request.Outcome,
            AgentNotes = request.AgentNotes
        };

        await _callLogs.AddAsync(callLog);

        if (!string.IsNullOrWhiteSpace(request.AgentNotes))
        {
            await _context.AgentNotes.AddAsync(new AgentNote
            {
                CustomerId = request.CustomerId,
                AgentId = agentId,
                Note = request.AgentNotes
            });
        }

        if (request.ActiveCallId.HasValue)
        {
            var active = await _activeCalls.GetByIdAsync(request.ActiveCallId.Value);
            if (active != null)
            {
                _activeCalls.Remove(active);
            }
        }

        await _callLogs.SaveChangesAsync();
        await _context.SaveChangesAsync();

        callLog.Customer = customer;
        callLog.Agent = await _context.Users.FindAsync(agentId);
        return Ok(callLog.ToDto());
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Agent,Admin,Supervisor")]
public class CallsController : ControllerBase
{
    private readonly IActiveCallRepository _activeCalls;
    private readonly ICustomerRepository _customers;

    public CallsController(IActiveCallRepository activeCalls, ICustomerRepository customers)
    {
        _activeCalls = activeCalls;
        _customers = customers;
    }

    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<ActiveQueueItemDto>>> GetActiveQueue()
    {
        var calls = await _activeCalls.GetActiveAsync();
        return Ok(calls.Select(c => new ActiveQueueItemDto(c.Id, c.CustomerId, c.Customer.Name, c.Intent, c.Status)));
    }

    [HttpPost("simulate")]
    public async Task<ActionResult<IncomingCallDto>> Simulate([FromBody] SimulateCallRequest request)
    {
        var customer = await _customers.GetByPhoneAsync(request.Phone);
        if (customer == null)
            return Ok(new IncomingCallDto(0, 0, request.Phone, "Unknown Caller", null, null));

        var latestOrder = customer.Orders.OrderByDescending(o => o.OrderDate).FirstOrDefault();
        var activeCall = new ActiveCall
        {
            CustomerId = customer.Id,
            Phone = request.Phone,
            Intent = "Order Status",
            Status = "Ringing",
            CustomerQuestion = "Where is my order?",
            AiSummary = $"Customer {customer.Name} is calling about their latest order."
        };
        await _activeCalls.AddAsync(activeCall);
        await _activeCalls.SaveChangesAsync();

        return Ok(new IncomingCallDto(
            activeCall.Id, customer.Id, customer.Phone, customer.Name,
            latestOrder?.OrderNumber, latestOrder?.Status));
    }

    [HttpPost("{id:int}/accept")]
    public async Task<IActionResult> Accept(int id)
    {
        var call = await _activeCalls.GetByIdAsync(id);
        if (call == null) return NotFound();
        call.Status = "Live";
        await _activeCalls.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id:int}/reject")]
    public async Task<IActionResult> Reject(int id)
    {
        var call = await _activeCalls.GetByIdAsync(id);
        if (call == null) return NotFound();
        _activeCalls.Remove(call);
        await _activeCalls.SaveChangesAsync();
        return Ok();
    }

    [HttpGet("{customerId:int}/assist")]
    public async Task<ActionResult<AssistConsoleDto>> GetAssistConsole(int customerId)
    {
        var customer = await _customers.GetByIdWithDetailsAsync(customerId);
        if (customer == null) return NotFound();

        var active = (await _activeCalls.GetActiveAsync()).FirstOrDefault(c => c.CustomerId == customerId);
        var latestOrder = customer.Orders.OrderByDescending(o => o.OrderDate).FirstOrDefault();

        return Ok(new AssistConsoleDto(
            customer.ToDto(),
            active?.AiSummary ?? "No AI summary available.",
            active?.CustomerQuestion ?? "Where is my order?",
            active?.Intent ?? "Order Status",
            customer.Orders.Take(5).Select(o => o.ToDto()),
            customer.CallLogs.Take(10).Select(c => c.ToDto())));
    }
}
