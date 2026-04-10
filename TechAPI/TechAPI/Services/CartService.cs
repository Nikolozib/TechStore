using Microsoft.EntityFrameworkCore;
using TechAPI.Data;
using TechAPI.Models;
using TechAPI.Models.DTOs;

namespace TechAPI.Services
{
    public class CartService : ICartService
    {
        private readonly TechStoreContext _context;
        private readonly ILogger<CartService> _logger;

        public CartService(TechStoreContext context, ILogger<CartService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<List<CartDto>> GetCartAsync(
            int userId,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Getting cart for user: {UserId}", userId);

            var cartItems = await _context.Carts
                .AsNoTracking()
                .Where(c => c.UserID == userId)
                .Include(c => c.Product)
                .OrderByDescending(c => c.AddedDate)
                .Select(c => new CartDto
                {
                    CartID = c.CartID,
                    ProductID = c.ProductID,
                    ProductName = c.Product!.ProductName,
                    ProductImage = c.Product.ImageURL,
                    Price = c.Product.Price,
                    Quantity = c.Quantity,
                    AddedDate = c.AddedDate
                })
                .ToListAsync(cancellationToken);

            _logger.LogInformation("Found {Count} cart items for user: {UserId}", cartItems.Count, userId);

            return cartItems;
        }

        public async Task AddToCartAsync(
            int userId,
            CartAddDto dto,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Adding to cart: UserId={UserId}, ProductId={ProductId}, Quantity={Quantity}",
                userId, dto.ProductID, dto.Quantity);

            // Validate product exists
            var productExists = await _context.Products
                .AnyAsync(p => p.ProductID == dto.ProductID, cancellationToken);

            if (!productExists)
            {
                _logger.LogWarning("Product not found: {ProductId}", dto.ProductID);
                throw new KeyNotFoundException($"Product with ID {dto.ProductID} not found");
            }

            // Check if item already in cart
            var existingCartItem = await _context.Carts
                .FirstOrDefaultAsync(
                    c => c.UserID == userId && c.ProductID == dto.ProductID,
                    cancellationToken);

            if (existingCartItem != null)
            {
                // Update existing item quantity
                existingCartItem.Quantity += dto.Quantity;
                
                if (existingCartItem.Quantity > 99)
                    throw new InvalidOperationException("Cannot add more than 99 of the same item");

                _logger.LogInformation("Updated existing cart item: CartId={CartId}, NewQuantity={Quantity}",
                    existingCartItem.CartID, existingCartItem.Quantity);
            }
            else
            {
                // Add new item to cart
                var cartItem = new Cart
                {
                    UserID = userId,
                    ProductID = dto.ProductID,
                    Quantity = dto.Quantity,
                    AddedDate = DateTime.UtcNow
                };

                _context.Carts.Add(cartItem);
                _logger.LogInformation("Added new cart item: ProductId={ProductId}, Quantity={Quantity}",
                    dto.ProductID, dto.Quantity);
            }

            await _context.SaveChangesAsync(cancellationToken);
            _logger.LogInformation("Cart updated successfully for user: {UserId}", userId);
        }

        public async Task UpdateQuantityAsync(
            int userId,
            int cartId,
            int quantity,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Updating cart quantity: CartId={CartId}, NewQuantity={Quantity}",
                cartId, quantity);

            var cartItem = await _context.Carts
                .FirstOrDefaultAsync(
                    c => c.CartID == cartId && c.UserID == userId,
                    cancellationToken);

            if (cartItem == null)
            {
                _logger.LogWarning("Cart item not found: CartId={CartId}, UserId={UserId}", cartId, userId);
                throw new KeyNotFoundException($"Cart item with ID {cartId} not found");
            }

            cartItem.Quantity = quantity;
            await _context.SaveChangesAsync(cancellationToken);

            _logger.LogInformation("Cart item updated successfully: CartId={CartId}, NewQuantity={Quantity}",
                cartId, quantity);
        }

        public async Task RemoveFromCartAsync(
            int userId,
            int cartId,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Removing cart item: CartId={CartId}, UserId={UserId}", cartId, userId);

            var cartItem = await _context.Carts
                .FirstOrDefaultAsync(
                    c => c.CartID == cartId && c.UserID == userId,
                    cancellationToken);

            if (cartItem == null)
            {
                _logger.LogWarning("Cart item not found: CartId={CartId}, UserId={UserId}", cartId, userId);
                throw new KeyNotFoundException($"Cart item with ID {cartId} not found");
            }

            _context.Carts.Remove(cartItem);
            await _context.SaveChangesAsync(cancellationToken);

            _logger.LogInformation("Cart item removed successfully: CartId={CartId}", cartId);
        }
    }
}
