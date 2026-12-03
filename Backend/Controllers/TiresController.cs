using Microsoft.AspNetCore.Mvc;
using TireShop.Services;

namespace TireShop.Controllers;

[ApiController]
[Route("api/tires")]
public class TiresController : ControllerBase
{
    private readonly TireService service;
    public TiresController(TireService service) { this.service = service; }
    [HttpGet]
    public IActionResult Get() => Ok(service.GetAll());
}
