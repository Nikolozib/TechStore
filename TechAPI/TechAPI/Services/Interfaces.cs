using TechAPI.Models;
using TechAPI.Models.DTOs;

namespace TechAPI.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto, CancellationToken cancellationToken = default);
        Task<AuthResponseDto> LoginAsync(LoginDto dto, CancellationToken cancellationToken = default);
    }

    public interface ICartService
    {
        Task<List<CartDto>> GetCartAsync(int userId, CancellationToken cancellationToken = default);
        Task AddToCartAsync(int userId, CartAddDto dto, CancellationToken cancellationToken = default);
        Task UpdateQuantityAsync(int userId, int cartId, int quantity, CancellationToken cancellationToken = default);
        Task RemoveFromCartAsync(int userId, int cartId, CancellationToken cancellationToken = default);
    }

    public interface ITokenService
    {
        string GenerateToken(User user);
        DateTime GetTokenExpiration();
    }
}
