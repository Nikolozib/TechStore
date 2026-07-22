using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechAPI.Data;
using TechAPI.Models;

namespace TechAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly TechStoreContext _context;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(TechStoreContext context, ILogger<ProductsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        private const int MaxLimit = 100;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetAll(
            [FromQuery] string? category = null,
            [FromQuery] int limit = 40,
            CancellationToken cancellationToken = default)
        {
            limit = Math.Clamp(limit, 1, MaxLimit);

            _logger.LogInformation("Getting products - Category: {Category}, Limit: {Limit}",
                category, limit);

            var query = _context.Products
                .Include(p => p.Category)
                .AsNoTracking();

            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(p => p.Category != null && p.Category.CategoryName == category);
            }

            var products = await query.Take(limit).ToListAsync(cancellationToken);

            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetById(int id, CancellationToken cancellationToken)
        {
            _logger.LogInformation("Getting product by ID: {ProductId}", id);

            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.ProductID == id, cancellationToken);

            if (product == null)
            {
                _logger.LogWarning("Product not found: {ProductId}", id);
                return NotFound(new { message = "Product not found" });
            }

            return Ok(product);
        }
    }
}
