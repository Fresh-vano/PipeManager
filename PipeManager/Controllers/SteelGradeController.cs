using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PipeManager.Data;
using PipeManager.Models;

namespace PipeManager.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SteelGradeController : ControllerBase
    {
        private readonly PipeDbContext _context;

        public SteelGradeController(PipeDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<SteelGrade>>> GetSteelGrades()
        {
            return await _context.SteelGrades.ToListAsync();
        }
    }
}


