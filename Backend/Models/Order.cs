namespace TireShop.Models;

public class OrderRequest
{
    public string CustomerName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Address { get; set; } = "";
    public List<OrderItem> Items { get; set; } = new();
}
public class OrderItem
{
    public int TireId { get; set; }
    public int Quantity { get; set; }
}
public class Order
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public OrderRequest Details { get; set; } = new();
    public decimal Total { get; set; }
}
