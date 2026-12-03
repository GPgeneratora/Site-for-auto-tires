using Microsoft.AspNetCore.Mvc;
using TireShop.Models;
using TireShop.Services;

namespace TireShop.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController : ControllerBase
{
    private readonly TireService service;
    public OrdersController(TireService service) { this.service = service; }
    [HttpPost]
    public IActionResult Post(OrderRequest request)
    {
        try
        {
            var order = service.CreateOrder(request);
            return StatusCode(201, new { order.Id, order.Total });
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }
}
