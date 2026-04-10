using System;
using System.Linq;
using System.Threading.Tasks;
using BenchmarkDotNet.Attributes;
using Microsoft.EntityFrameworkCore;
using TechAPI.Data;
using TechAPI.Models;

namespace TechAPI.Benchmarks
{
    [MemoryDiagnoser]
    public class CartBenchmarkOptimized
    {
        private TechStoreContext _context = null!;

        [GlobalSetup]
        public void Setup()
        {
            var options = new DbContextOptionsBuilder<TechStoreContext>()
                .UseSqlServer("Server=(localdb)\\mssqllocaldb;Database=TechStoreDb;Trusted_Connection=true;")
                .Options;

            _context = new TechStoreContext(options);
            _context.Database.EnsureCreated();

            // Seed test data
            if (!_context.Users.Any())
            {
                var user = new User { Username = "testuser", Email = "test@example.com", PasswordHash = "hash" };
                _context.Users.Add(user);
                _context.SaveChanges();

                var category = new Category { CategoryName = "Test" };
                _context.Categories.Add(category);
                _context.SaveChanges();

                for (int i = 0; i < 10; i++)
                {
                    var product = new Product { ProductName = $"Product {i}", Description = "Test", Price = 10 + i, StockQuantity = 100, CategoryID = category.CategoryID, ImageURL = "" };
                    _context.Products.Add(product);
                }
                _context.SaveChanges();
            }
        }

        [Benchmark]
        public async Task GetCartOptimized()
        {
            var userId = _context.Users.First().UserID;
            var carts = await _context.Carts
                .AsNoTracking()
                .Where(c => c.UserID == userId)
                .Select(c => new CartDto
                {
                    CartID = c.CartID,
                    ProductID = c.ProductID,
                    ProductName = c.Product!.ProductName,
                    Price = c.Product!.Price,
                    Quantity = c.Quantity
                })
                .ToListAsync();
        }

        [Benchmark]
        public async Task AddToCartOptimized()
        {
            var user = _context.Users.First();
            var product = _context.Products.First();

            await _context.Database.ExecuteSqlInterpolatedAsync(
                $@"
                MERGE INTO Carts WITH (SERIALIZABLE) AS target
                USING (SELECT {user.UserID} AS UserID, {product.ProductID} AS ProductID) AS src
                ON target.UserID = src.UserID AND target.ProductID = src.ProductID
                WHEN MATCHED THEN
                    UPDATE SET Quantity = target.Quantity + 1
                WHEN NOT MATCHED THEN
                    INSERT (UserID, ProductID, Quantity, AddedDate)
                    VALUES (src.UserID, src.ProductID, 1, GETUTCDATE());
                ");
        }

        [GlobalCleanup]
        public void Cleanup()
        {
            _context?.Dispose();
        }
    }
}
