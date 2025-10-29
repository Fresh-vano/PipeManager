using System.ComponentModel.DataAnnotations;

namespace PipeManager.Models
{
    public class Pipe
    {
        public int Id { get; set; }
        
        [Required]
        public string Number { get; set; } = string.Empty;
        
        [Required]
        public bool IsGood { get; set; } // true - годная, false - брак
        
        [Required]
        public int SteelGradeId { get; set; }
        public SteelGrade SteelGrade { get; set; } = null!;
        
        [Required]
        [Range(0, double.MaxValue, ErrorMessage = "Размер должен быть положительным числом")]
        public double Size { get; set; }
        
        [Required]
        [Range(0, double.MaxValue, ErrorMessage = "Вес должен быть положительным числом")]
        public double Weight { get; set; }
        
        public List<PackagePipe> PackagePipes { get; set; } = new();
        
        public bool IsInPackage => PackagePipes.Any();
    }
}


