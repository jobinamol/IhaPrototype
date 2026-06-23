namespace IhaCallCenter.Api.Models;

public class Customer
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<CallLog> CallLogs { get; set; } = new List<CallLog>();
    public ICollection<AgentNote> AgentNotes { get; set; } = new List<AgentNote>();
}
