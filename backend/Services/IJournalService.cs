namespace backend.Services;

public interface IJournalService
{
    Task LogAsync(string reservationCode, string action, string ipAddress, string userAgent,
        string? oldValues = null, string? newValues = null);

    void AddEntry(string reservationCode, string action, string ipAddress, string userAgent,
        string? oldValues = null, string? newValues = null);
}
