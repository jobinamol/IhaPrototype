namespace IhaCallCenter.Api.Models;

public class CallLog
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public int? AgentId { get; set; }
    public User? Agent { get; set; }
    public DateTime CallTime { get; set; }
    public int DurationSeconds { get; set; }
    public string Intent { get; set; } = string.Empty;
    public string Outcome { get; set; } = string.Empty;
    public string? AgentNotes { get; set; }
}

public class AgentNote
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public int AgentId { get; set; }
    public User Agent { get; set; } = null!;
    public string Note { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class SystemSetting
{
    public int Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}

public class ActiveCall
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public string Phone { get; set; } = string.Empty;
    public string Intent { get; set; } = string.Empty;
    public string Status { get; set; } = "Waiting";
    public string? AiSummary { get; set; }
    public string? CustomerQuestion { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
