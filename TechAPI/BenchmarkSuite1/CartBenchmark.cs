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
    public class CartBenchmark
    {
        private TechStoreContext _context = null !;
        [GlobalSetup]
        public void Setup()
        {
            var options = new DbContextOptionsBuilder<TechStoreContext>().UseSqlServer("Server=(localdb)\\mssqllocaldb;Database=TechStoreDb;Trusted_Connection=true;").Options;
            _context = new TechStoreContext(options);
            _context.Database.EnsureCreated();
            // Seed test data
            if (!_context.Users.Any())
            {
                var user = new User
                {
                    Username = "testuser",
                    Email = "test@example.com",
                    PasswordHash = "hash"
                };
                _context.Users.Add(user);
                _context.SaveChanges();
                var category = new Category
                {
                    CategoryName = "Test"
                };
                _context.Categories.Add(category);
                _context.SaveChanges();
                for (int i = 0; i < 10; i++)
                {
                    var product = new Product
                    {
                        ProductName = $"Product {i}",
                        Description = "Test",
                        Price = 10 + i,
                        StockQuantity = 100,
                        CategoryID = category.CategoryID,
                        ImageURL = ""
                    };
                    _context.Products.Add(product);
                }

                _context.SaveChanges();
            }
        }

        [Benchmark]
        public async Task GetCart()
        {
            var userId = _context.Users.First().UserID;
            await _context.Carts
                .Include(c => c.Product)
                .Where(c => c.UserID == userId)
                .ToListAsync();
        }

        [Benchmark]
        public async Task AddToCart()
        {
            var user = _context.Users.First();
            var product = _context.Products.First();

            var existing = await _context.Carts
                .FirstOrDefaultAsync(c => c.UserID == user.UserID && c.ProductID == product.ProductID);

            if (existing != null)
            {
                existing.Quantity += 1;
            }
            else
            {
                _context.Carts.Add(new Cart { UserID = user.UserID, ProductID = product.ProductID, Quantity = 1 });
            }

            await _context.SaveChangesAsync();
        }

        [GlobalCleanup]
        public void Cleanup()
        {
            _context?.Dispose();
        }
    }
}