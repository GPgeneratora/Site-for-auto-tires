namespace TireShop.Models;

public class Tire
{
    public int Id { get; set; }
    public string Brand { get; set; } = "";
    public string Name { get; set; } = "";
    public string Season { get; set; } = "";
    public string Size { get; set; } = "";
    public decimal Price { get; set; }
    public int Stock { get; set; }
}
