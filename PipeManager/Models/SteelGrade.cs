namespace PipeManager.Models
{
    public class SteelGrade
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        
        public List<Pipe> Pipes { get; set; } = new();
    }
}


