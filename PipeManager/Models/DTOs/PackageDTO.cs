using System.ComponentModel.DataAnnotations;

namespace PipeManager.Models.DTOs
{
    public class PackageDTO
    {
        public int Id { get; set; }
        
        [Required(ErrorMessage = "Номер пакета обязателен")]
        public string Number { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Дата обязательна")]
        public DateTime Date { get; set; }
        
        public List<PipeDTO> Pipes { get; set; } = new();
    }
}


