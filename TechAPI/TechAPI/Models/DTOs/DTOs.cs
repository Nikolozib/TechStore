using System.ComponentModel.DataAnnotations;

namespace TechAPI.Models.DTOs
{
    // ============================================
    // Auth DTOs
    // ============================================
    
    public class RegisterDto
    {
        [Required(ErrorMessage = "Username is required")]
        [StringLength(50, MinimumLength = 3)]
        public string Username { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        [StringLength(100, MinimumLength = 6)]
        public string Password { get; set; } = string.Empty;
    }

    public class LoginDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }

    public class AuthResponseDto
    {
        public int UserID { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
    }

    // ============================================
    // Cart DTOs
    // ============================================
    
    public class CartDto
    {
        public int CartID { get; set; }
        public int ProductID { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string? ProductImage { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
        public decimal Subtotal => Price * Quantity;
        public DateTime AddedDate { get; set; }
    }

    public class CartAddDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int ProductID { get; set; }

        [Required]
        [Range(1, 99)]
        public int Quantity { get; set; } = 1;
    }

    public class CartUpdateDto
    {
        [Required]
        [Range(1, 99)]
        public int Quantity { get; set; }
    }

    // ============================================
    // Response Wrappers
    // ============================================
    
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }
    }

    public class ErrorResponse
    {
        public string Message { get; set; } = string.Empty;
        public IEnumerable<string>? Errors { get; set; }
        public string? TraceId { get; set; }
    }
}
