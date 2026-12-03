using System.Text.Json;
using TireShop.Models;

namespace TireShop.Services;

public class TireService
{
    private readonly object sync = new();
    private readonly string path;
    private StoreData data;
    public TireService(IWebHostEnvironment environment)
    {
        path = Path.Combine(environment.ContentRootPath, "Data", "store.json");
        data = JsonSerializer.Deserialize<StoreData>(File.ReadAllText(path), new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
    }
    public List<Tire> GetAll()
    {
        lock (sync) { return data.Tires.Select(t => new Tire { Id = t.Id, Brand = t.Brand, Name = t.Name, Season = t.Season, Size = t.Size, Price = t.Price, Stock = t.Stock }).ToList(); }
    }
    public Order CreateOrder(OrderRequest request)
    {
        lock (sync)
        {
            if (string.IsNullOrWhiteSpace(request.CustomerName) || string.IsNullOrWhiteSpace(request.Address) || !System.Net.Mail.MailAddress.TryCreate(request.Email, out _))
                throw new ArgumentException("Попълнете валидни данни за доставка.");
            if (request.Items == null || request.Items.Count == 0 || request.Items.Any(i => i == null || i.Quantity < 1 || i.Quantity > 20))
                throw new ArgumentException("Невалидни количества.");
            var items = request.Items.GroupBy(i => i.TireId).Select(g => new OrderItem { TireId = g.Key, Quantity = g.Sum(i => i.Quantity) }).ToList();
            decimal total = 0;
            foreach (var item in items)
            {
                var tire = data.Tires.Find(t => t.Id == item.TireId);
                if (tire == null || tire.Stock < item.Quantity) throw new ArgumentException("Недостатъчна наличност или невалидна гума.");
                total += tire.Price * item.Quantity;
            }
            // Prepare a new state before persisting, so failed writes do not change stock.
            var next = JsonSerializer.Deserialize<StoreData>(JsonSerializer.Serialize(data))!;
            foreach (var item in items) next.Tires.Find(t => t.Id == item.TireId)!.Stock -= item.Quantity;
            request.Items = items;
            var order = new Order { Id = next.Orders.Count == 0 ? 1 : next.Orders.Max(o => o.Id) + 1, CreatedAt = DateTime.UtcNow, Details = request, Total = total };
            next.Orders.Add(order);
            File.WriteAllText(path + ".tmp", JsonSerializer.Serialize(next, new JsonSerializerOptions { WriteIndented = true }));
            File.Move(path + ".tmp", path, true);
            data = next;
            return order;
        }
    }
}
public class StoreData
{
    public List<Tire> Tires { get; set; } = new();
    public List<Order> Orders { get; set; } = new();
}
