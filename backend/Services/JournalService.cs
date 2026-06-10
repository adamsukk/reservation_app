using backend.Data;
using backend.Models;

namespace backend.Services;

public class JournalService : IJournalService
{
    private readonly ApplicationDbContext _context;

    public JournalService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task LogAsync(string reservationCode, string action, string ipAddress, string userAgent,
        string? oldValues = null, string? newValues = null)
    {
        AddEntry(reservationCode, action, ipAddress, userAgent, oldValues, newValues);
        await _context.SaveChangesAsync();
    }

    public void AddEntry(string reservationCode, string action, string ipAddress, string userAgent,
        string? oldValues = null, string? newValues = null)
    {
        _context.JournalEntries.Add(new JournalEntry
        {
            ReservationCode = reservationCode,
            Action = action,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            Timestamp = DateTime.UtcNow,
            OldValues = oldValues,
            NewValues = newValues
        });
    }
}
