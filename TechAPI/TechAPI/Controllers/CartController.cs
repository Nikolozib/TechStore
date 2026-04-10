using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TechAPI.Models.DTOs;
using TechAPI.Services;

namespace TechAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;
        private readonly ILogger<CartController> _logger;

        public CartController(ICartService cartService, ILogger<CartController> logger)
        {
            _cartService = cartService;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<List<CartDto>>> GetCart(CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            _logger.LogInformation("Getting cart for user: {UserId}", userId);

            var cartItems = await _cartService.GetCartAsync(userId, cancellationToken);
            return Ok(cartItems);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart(
            [FromBody] CartAddDto dto,
            CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetUserId();
            _logger.LogInformation("Adding to cart: UserId={UserId}, ProductId={ProductId}",
                userId, dto.ProductID);

            await _cartService.AddToCartAsync(userId, dto, cancellationToken);

            return Ok(new ApiResponse<object>
            {
                Success = true,
                Message = "Item added to cart successfully"
            });
        }

        [HttpPut("{cartId}")]
        public async Task<IActionResult> UpdateQuantity(
            int cartId,
            [FromBody] CartUpdateDto dto,
            CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetUserId();
            _logger.LogInformation("Updating cart: UserId={UserId}, CartId={CartId}",
                userId, cartId);

            await _cartService.UpdateQuantityAsync(userId, cartId, dto.Quantity, cancellationToken);

            return NoContent();
        }

        [HttpDelete("{cartId}")]
        public async Task<IActionResult> RemoveFromCart(
            int cartId,
            CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            _logger.LogInformation("Removing from cart: UserId={UserId}, CartId={CartId}",
                userId, cartId);

            await _cartService.RemoveFromCartAsync(userId, cartId, cancellationToken);

            return NoContent();
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                _logger.LogError("Failed to extract user ID from claims");
                throw new UnauthorizedAccessException("User ID not found in token");
            }

            return userId;
        }
    }
}
