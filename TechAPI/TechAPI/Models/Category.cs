using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TechAPI.Models
{
    [Table("Categories")]
    public class Category
    {
        [Key]
        public int CategoryID { get; set; }

        [Required]
        [MaxLength(100)]
        public string CategoryName { get; set; } = string.Empty;

        // NOTE: DB schema doesn't have this column (see API logs: "Invalid column name 'Description'").
        // Keep it unmapped until you add the column via a migration / DB update.
        [NotMapped]
        public string? Description { get; set; }
    }
}
