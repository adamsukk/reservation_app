using System.Text.Json;
using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class ReservationService : IReservationService
{
    private readonly ApplicationDbContext _context;
    private readonly IJournalService _journalService;
    private readonly IConfiguration _configuration;

    public ReservationService(ApplicationDbContext context, IJournalService journalService, IConfiguration configuration)
    {
        _context = context;
        _journalService = journalService;
        _configuration = configuration;
    }

    public async Task<ReservationResponseDto> CreateAsync(CreateReservationDto dto, string ipAddress, string userAgent)
    {
        var maxTickets = _configuration.GetValue<int>("Event:MaxTicketsPerReservation", 10);
        var totalSeats = _configuration.GetValue<int>("Event:TotalSeats", 100);

        if (dto.TicketCount > maxTickets)
            throw new InvalidOperationException($"Maximální počet lístků na rezervaci je {maxTickets}.");

        var reservedCount = await _context.Reservations
            .Where(r => r.IsActive)
            .SumAsync(r => (int?)r.TicketCount) ?? 0;

        if (reservedCount + dto.TicketCount > totalSeats)
            throw new InvalidOperationException($"Nedostatek volných míst. Zbývá {totalSeats - reservedCount} míst.");

        var code = await GenerateUniqueCodeAsync();
        var reservation = new Reservation
        {
            Code = code,
            Email = dto.Email,
            Phone = dto.Phone,
            TicketCount = dto.TicketCount,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        _context.Reservations.Add(reservation);
        _journalService.AddEntry(code, "CREATE", ipAddress, userAgent,
            null, JsonSerializer.Serialize(new { dto.Email, dto.Phone, dto.TicketCount }));
        await _context.SaveChangesAsync();

        return MapToDto(reservation);
    }

    public async Task<ReservationResponseDto?> GetByCodeAsync(string code)
    {
        var reservation = await _context.Reservations
            .FirstOrDefaultAsync(r => r.Code == code.ToUpper() && r.IsActive);
        return reservation == null ? null : MapToDto(reservation);
    }

    public async Task<ReservationResponseDto> UpdateAsync(string code, UpdateReservationDto dto, string ipAddress, string userAgent)
    {
        var reservation = await _context.Reservations
            .FirstOrDefaultAsync(r => r.Code == code.ToUpper() && r.IsActive)
            ?? throw new KeyNotFoundException("Rezervace nenalezena.");

        var maxTickets = _configuration.GetValue<int>("Event:MaxTicketsPerReservation", 10);
        var totalSeats = _configuration.GetValue<int>("Event:TotalSeats", 100);

        if (dto.TicketCount > maxTickets)
            throw new InvalidOperationException($"Maximální počet lístků na rezervaci je {maxTickets}.");

        var reservedCount = await _context.Reservations
            .Where(r => r.IsActive && r.Code != code.ToUpper())
            .SumAsync(r => (int?)r.TicketCount) ?? 0;

        if (reservedCount + dto.TicketCount > totalSeats)
            throw new InvalidOperationException($"Nedostatek volných míst. Zbývá {totalSeats - reservedCount} míst.");

        var oldValues = JsonSerializer.Serialize(new { reservation.Email, reservation.Phone, reservation.TicketCount });

        reservation.Email = dto.Email;
        reservation.Phone = dto.Phone;
        reservation.TicketCount = dto.TicketCount;
        reservation.UpdatedAt = DateTime.UtcNow;

        _journalService.AddEntry(code.ToUpper(), "UPDATE", ipAddress, userAgent,
            oldValues, JsonSerializer.Serialize(new { dto.Email, dto.Phone, dto.TicketCount }));
        await _context.SaveChangesAsync();

        return MapToDto(reservation);
    }

    public async Task DeleteAsync(string code, string ipAddress, string userAgent)
    {
        var reservation = await _context.Reservations
            .FirstOrDefaultAsync(r => r.Code == code.ToUpper() && r.IsActive)
            ?? throw new KeyNotFoundException("Rezervace nenalezena.");

        var oldValues = JsonSerializer.Serialize(new { reservation.Email, reservation.Phone, reservation.TicketCount });

        reservation.IsActive = false;
        reservation.UpdatedAt = DateTime.UtcNow;

        _journalService.AddEntry(code.ToUpper(), "DELETE", ipAddress, userAgent, oldValues, null);
        await _context.SaveChangesAsync();
    }

    public async Task<EventConfigDto> GetEventConfigAsync()
    {
        var totalSeats = _configuration.GetValue<int>("Event:TotalSeats", 100);
        var reservedCount = await _context.Reservations
            .Where(r => r.IsActive)
            .SumAsync(r => (int?)r.TicketCount) ?? 0;

        return new EventConfigDto
        {
            EventName = _configuration["Event:Name"] ?? "Silvestrovský večer 2027",
            EventDate = _configuration.GetValue("Event:Date", new DateTime(2027, 12, 31, 19, 0, 0)),
            TotalSeats = totalSeats,
            AvailableSeats = totalSeats - reservedCount,
            MaxTicketsPerReservation = _configuration.GetValue<int>("Event:MaxTicketsPerReservation", 10)
        };
    }

    private async Task<string> GenerateUniqueCodeAsync()
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        var random = new Random();
        string code;
        do
        {
            var p1 = new string(Enumerable.Range(0, 3).Select(_ => chars[random.Next(chars.Length)]).ToArray());
            var p2 = new string(Enumerable.Range(0, 6).Select(_ => chars[random.Next(chars.Length)]).ToArray());
            code = $"{p1}-{p2}";
        }
        while (await _context.Reservations.AnyAsync(r => r.Code == code));
        return code;
    }

    private static ReservationResponseDto MapToDto(Reservation r) => new()
    {
        Code = r.Code,
        Email = r.Email,
        Phone = r.Phone,
        TicketCount = r.TicketCount,
        CreatedAt = r.CreatedAt,
        UpdatedAt = r.UpdatedAt
    };
}
