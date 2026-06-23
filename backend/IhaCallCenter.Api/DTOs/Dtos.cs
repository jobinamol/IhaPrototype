namespace IhaCallCenter.Api.DTOs;

public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string Username, string FullName, string Role, int UserId);
public record CreateUserRequest(string Username, string Password, string FullName, string Email, string Role);

public record CustomerDto(int Id, string Name, string Phone, string Email, string Language);
public record OrderItemDto(int Id, string ProductName, string Status);
public record OrderDto(int Id, string OrderNumber, string Status, DateTime OrderDate, IEnumerable<OrderItemDto> Items);
public record CallLogDto(int Id, int CustomerId, string CustomerName, string? AgentName, DateTime CallTime, int DurationSeconds, string Intent, string Outcome, string? AgentNotes);
public record AgentNoteDto(int Id, string Note, string AgentName, DateTime CreatedAt);

public record CustomerDetailDto(
    int Id, string Name, string Phone, string Email, string Language,
    IEnumerable<OrderDto> Orders,
    IEnumerable<CallLogDto> CallHistory,
    IEnumerable<AgentNoteDto> Notes);

public record AgentDashboardDto(
    int TodaysCalls, int AiResolved, int Escalated,
    IEnumerable<ActiveQueueItemDto> Queue);

public record ActiveQueueItemDto(int Id, int CustomerId, string Customer, string Intent, string Status);

public record IncomingCallDto(int Id, int CustomerId, string Phone, string CustomerName, string? LatestOrder, string? OrderStatus);

public record AssistConsoleDto(
    CustomerDto Customer,
    string AiSummary,
    string CustomerQuestion,
    string Intent,
    IEnumerable<OrderDto> LatestOrders,
    IEnumerable<CallLogDto> PreviousCalls);

public record SaveCallRequest(int CustomerId, int? ActiveCallId, string Intent, string Outcome, string AgentNotes, int DurationSeconds);

public record SupervisorDashboardDto(
    int TotalCalls, int AiResolved, int Escalated, decimal AiSuccessRate,
    IEnumerable<DailyVolumeDto> DailyCallVolume,
    IEnumerable<EscalationReasonDto> EscalationReasons,
    IEnumerable<AgentPerformanceDto> AgentPerformance);

public record DailyVolumeDto(string Date, int Count);
public record EscalationReasonDto(string Reason, int Count);
public record AgentPerformanceDto(string Agent, int Calls, string AvgDuration);

public record SettingsDto(Dictionary<string, string> Values);
public record SaveSettingsRequest(Dictionary<string, string> Values);

public record SimulateCallRequest(string Phone);
