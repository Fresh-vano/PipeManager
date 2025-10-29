using System.ComponentModel.DataAnnotations;

namespace PipeManager.Models
{
    public class Package
    {
        public int Id { get; set; }
        
        [Required]
        public string Number { get; set; } = string.Empty;
        
        [Required]
        public DateTime Date { get; set; }
        
        public List<PackagePipe> Pipes { get; set; } = new();
    }
}


