using backend.DTOs;

namespace backend.Services;

public interface IReservationService
{
    Task<ReservationResponseDto> CreateAsync(CreateReservationDto dto, string ipAddress, string userAgent);
    Task<ReservationResponseDto?> GetByCodeAsync(string code);
    Task<ReservationResponseDto> UpdateAsync(string code, UpdateReservationDto dto, string ipAddress, string userAgent);
    Task DeleteAsync(string code, string ipAddress, string userAgent);
    Task<EventConfigDto> GetEventConfigAsync();
}
