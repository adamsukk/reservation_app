using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReservationsController : ControllerBase
{
    private readonly IReservationService _service;

    public ReservationsController(IReservationService service)
    {
        _service = service;
    }

    [HttpGet("{code}")]
    public async Task<ActionResult<ReservationResponseDto>> Get(string code)
    {
        var reservation = await _service.GetByCodeAsync(code);
        if (reservation == null)
            return NotFound(new { message = "Rezervace nenalezena." });
        return Ok(reservation);
    }

    [HttpPost]
    public async Task<ActionResult<ReservationResponseDto>> Create([FromBody] CreateReservationDto dto)
    {
        try
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var ua = Request.Headers.UserAgent.ToString();
            var result = await _service.CreateAsync(dto, ip, ua);
            return CreatedAtAction(nameof(Get), new { code = result.Code }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{code}")]
    public async Task<ActionResult<ReservationResponseDto>> Update(string code, [FromBody] UpdateReservationDto dto)
    {
        try
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var ua = Request.Headers.UserAgent.ToString();
            var result = await _service.UpdateAsync(code, dto, ip, ua);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{code}")]
    public async Task<IActionResult> Delete(string code)
    {
        try
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var ua = Request.Headers.UserAgent.ToString();
            await _service.DeleteAsync(code, ip, ua);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
