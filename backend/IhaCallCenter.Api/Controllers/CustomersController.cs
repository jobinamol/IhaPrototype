using IhaCallCenter.Api.DTOs;
using IhaCallCenter.Api.Repositories;
using IhaCallCenter.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IhaCallCenter.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CustomersController : ControllerBase
{
    private readonly ICustomerRepository _customers;

    public CustomersController(ICustomerRepository customers) => _customers = customers;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomerDto>>> GetAll()
    {
        var list = await _customers.GetAllWithDetailsAsync();
        return Ok(list.Select(c => c.ToDto()));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CustomerDetailDto>> GetById(int id)
    {
        var customer = await _customers.GetByIdWithDetailsAsync(id);
        if (customer == null) return NotFound();

        return Ok(new CustomerDetailDto(
            customer.Id, customer.Name, customer.Phone, customer.Email, customer.Language,
            customer.Orders.Select(o => o.ToDto()),
            customer.CallLogs.Select(c => c.ToDto()),
            customer.AgentNotes.Select(n => n.ToDto())));
    }

    [HttpGet("lookup/{phone}")]
    public async Task<ActionResult<IncomingCallDto>> LookupByPhone(string phone)
    {
        var customer = await _customers.GetByPhoneAsync(phone);
        if (customer == null)
            return Ok(new IncomingCallDto(0, 0, phone, "Unknown Caller", null, null));

        var latestOrder = customer.Orders.OrderByDescending(o => o.OrderDate).FirstOrDefault();
        return Ok(new IncomingCallDto(
            customer.Id, customer.Id, customer.Phone, customer.Name,
            latestOrder?.OrderNumber, latestOrder?.Status));
    }
}
