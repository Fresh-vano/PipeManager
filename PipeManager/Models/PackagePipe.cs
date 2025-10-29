namespace PipeManager.Models
{
    public class PackagePipe
    {
        public int Id { get; set; }
        
        public int PackageId { get; set; }
        public Package Package { get; set; } = null!;
        
        public int PipeId { get; set; }
        public Pipe Pipe { get; set; } = null!;
    }
}


