using System.ComponentModel.DataAnnotations;

namespace PipeManager.Models.DTOs
{
    public class PipeDTO
    {
        public int Id { get; set; }
        
        [Required(ErrorMessage = "Номер трубы обязателен")]
        public string Number { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Укажите качество")]
        public bool IsGood { get; set; }
        
        [Required(ErrorMessage = "Марка стали обязательна")]
        public int SteelGradeId { get; set; }
        
        public string SteelGradeName { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Размер обязателен")]
        [Range(0.001, double.MaxValue, ErrorMessage = "Размер должен быть положительным числом")]
        public double Size { get; set; }
        
        [Required(ErrorMessage = "Вес обязателен")]
        [Range(0.001, double.MaxValue, ErrorMessage = "Вес должен быть положительным числом")]
        public double Weight { get; set; }
        
        public bool IsInPackage { get; set; }
    }
}


