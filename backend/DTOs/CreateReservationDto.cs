using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateReservationDto
{
    [Required(ErrorMessage = "Email je povinný.")]
    [EmailAddress(ErrorMessage = "Neplatný formát emailu.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Telefon je povinný.")]
    [RegularExpression(@"^(\+420\s?)?\d{3}\s?\d{3}\s?\d{3}$", ErrorMessage = "Neplatný formát telefonu.")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Počet lístků je povinný.")]
    [Range(1, 10, ErrorMessage = "Počet lístků musí být mezi 1 a 10.")]
    public int TicketCount { get; set; }
}
