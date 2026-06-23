using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using IhaCallCenter.Api.DTOs;
using IhaCallCenter.Api.Models;
using IhaCallCenter.Api.Repositories;
using Microsoft.IdentityModel.Tokens;

namespace IhaCallCenter.Api.Services;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
    Task<User?> CreateUserAsync(CreateUserRequest request);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IConfiguration _config;

    public AuthService(IUserRepository users, IConfiguration config)
    {
        _users = users;
        _config = config;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _users.GetByUsernameAsync(request.Username);
        if (user == null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = GenerateToken(user);
        return new LoginResponse(token, user.Username, user.FullName, user.Role.Name, user.Id);
    }

    public async Task<User?> CreateUserAsync(CreateUserRequest request)
    {
        if (await _users.GetByUsernameAsync(request.Username) != null)
            return null;

        var roleId = request.Role switch
        {
            RoleNames.Agent => 3,
            RoleNames.Supervisor => 2,
            RoleNames.Admin => 1,
            _ => 3
        };

        var user = new User
        {
            Username = request.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            FullName = request.FullName,
            Email = request.Email,
            RoleId = roleId,
            IsActive = true
        };

        await _users.AddAsync(user);
        await _users.SaveChangesAsync();
        return user;
    }

    private string GenerateToken(User user)
    {
        var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("JWT key not configured");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role.Name),
            new Claim("fullName", user.FullName)
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

public static class MappingExtensions
{
    public static CustomerDto ToDto(this Customer c) =>
        new(c.Id, c.Name, c.Phone, c.Email, c.Language);

    public static OrderDto ToDto(this Order o) =>
        new(o.Id, o.OrderNumber, o.Status, o.OrderDate, o.Items.Select(i => new OrderItemDto(i.Id, i.ProductName, i.Status)));

    public static CallLogDto ToDto(this CallLog c) =>
        new(c.Id, c.CustomerId, c.Customer?.Name ?? "", c.Agent?.FullName, c.CallTime, c.DurationSeconds, c.Intent, c.Outcome, c.AgentNotes);

    public static AgentNoteDto ToDto(this AgentNote n) =>
        new(n.Id, n.Note, n.Agent.FullName, n.CreatedAt);
}
