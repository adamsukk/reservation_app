namespace backend.DTOs;

public class EventConfigDto
{
    public string EventName { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public int TotalSeats { get; set; }
    public int AvailableSeats { get; set; }
    public int MaxTicketsPerReservation { get; set; }
}
