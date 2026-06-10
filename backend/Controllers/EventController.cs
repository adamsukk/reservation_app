using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EventController : ControllerBase
{
    private readonly IReservationService _service;

    public EventController(IReservationService service)
    {
        _service = service;
    }

    [HttpGet("config")]
    public async Task<ActionResult<EventConfigDto>> GetConfig()
    {
        var config = await _service.GetEventConfigAsync();
        return Ok(config);
    }
}
