using Microsoft.EntityFrameworkCore;
using TechAPI.Data;
using TechAPI.Helpers;
using TechAPI.Models;
using TechAPI.Models.DTOs;

namespace TechAPI.Services
{
    public class AuthService : IAuthService
    {
        private readonly TechStoreContext _context;
        private readonly ITokenService _tokenService;
        private readonly ILogger<AuthService> _logger;

        public AuthService(
            TechStoreContext context,
            ITokenService tokenService,
            ILogger<AuthService> logger)
        {
            _context = context;
            _tokenService = tokenService;
            _logger = logger;
        }

        public async Task<AuthResponseDto> RegisterAsync(
            RegisterDto dto,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Registering new user: {Email}", dto.Email);

            // Check if email already exists
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email.ToLower(), cancellationToken))
            {
                _logger.LogWarning("Registration failed: Email already exists - {Email}", dto.Email);
                throw new InvalidOperationException("Email already exists");
            }

            // Create new user
            var user = new User
            {
                Username = dto.Username.Trim(),
                Email = dto.Email.Trim().ToLower(),
                PasswordHash = PasswordHasher.Hash(dto.Password),
                CreatedDate = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync(cancellationToken);

            _logger.LogInformation("User registered successfully: {UserId} - {Email}", user.UserID, user.Email);

            return CreateAuthResponse(user);
        }

        public async Task<AuthResponseDto> LoginAsync(
            LoginDto dto,
            CancellationToken cancellationToken = default)
        {
            _logger.LogInformation("Login attempt for: {Email}", dto.Email);

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email.ToLower(), cancellationToken);

            if (user == null || !PasswordHasher.Verify(dto.Password, user.PasswordHash))
            {
                _logger.LogWarning("Login failed: Invalid credentials - {Email}", dto.Email);
                throw new UnauthorizedAccessException("Invalid email or password");
            }

            _logger.LogInformation("Login successful: {UserId} - {Email}", user.UserID, user.Email);

            return CreateAuthResponse(user);
        }

        private AuthResponseDto CreateAuthResponse(User user)
        {
            var token = _tokenService.GenerateToken(user);
            var expiresAt = _tokenService.GetTokenExpiration();

            return new AuthResponseDto
            {
                UserID = user.UserID,
                Username = user.Username,
                Email = user.Email,
                Token = token,
                ExpiresAt = expiresAt
            };
        }
    }
}
