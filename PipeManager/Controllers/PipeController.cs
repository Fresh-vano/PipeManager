using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PipeManager.Data;
using PipeManager.Models;
using PipeManager.Models.DTOs;

namespace PipeManager.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PipeController : ControllerBase
    {
        private readonly PipeDbContext _context;

        public PipeController(PipeDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PipeDTO>>> GetPipes([FromQuery] string? filter, [FromQuery] bool? isGood)
        {
            var query = _context.Pipes.Include(p => p.SteelGrade).Include(p => p.PackagePipes).AsQueryable();

            // Фильтрация по тексту
            if (!string.IsNullOrEmpty(filter))
            {
                query = query.Where(p => p.Number.Contains(filter));
            }

            // Фильтрация по качеству
            if (isGood.HasValue)
            {
                query = query.Where(p => p.IsGood == isGood.Value);
            }

            var pipes = await query
                .Select(p => new PipeDTO
                {
                    Id = p.Id,
                    Number = p.Number,
                    IsGood = p.IsGood,
                    SteelGradeId = p.SteelGradeId,
                    SteelGradeName = p.SteelGrade.Name,
                    Size = p.Size,
                    Weight = p.Weight,
                    IsInPackage = p.PackagePipes.Any()
                })
                .ToListAsync();

            return Ok(pipes);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PipeDTO>> GetPipe(int id)
        {
            var pipe = await _context.Pipes
                .Include(p => p.SteelGrade)
                .Include(p => p.PackagePipes)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pipe == null)
            {
                return NotFound();
            }

            var pipeDto = new PipeDTO
            {
                Id = pipe.Id,
                Number = pipe.Number,
                IsGood = pipe.IsGood,
                SteelGradeId = pipe.SteelGradeId,
                SteelGradeName = pipe.SteelGrade.Name,
                Size = pipe.Size,
                Weight = pipe.Weight,
                IsInPackage = pipe.PackagePipes.Any()
            };

            return Ok(pipeDto);
        }

        [HttpPost]
        public async Task<ActionResult<PipeDTO>> CreatePipe([FromBody] PipeDTO pipeDto)
        {
            // Проверка уникальности номера
            if (await _context.Pipes.AnyAsync(p => p.Number == pipeDto.Number))
            {
                return BadRequest("Труба с таким номером уже существует");
            }

            // Проверка существования марки стали
            if (!await _context.SteelGrades.AnyAsync(s => s.Id == pipeDto.SteelGradeId))
            {
                return BadRequest("Указанная марка стали не существует");
            }

            var pipe = new Pipe
            {
                Number = pipeDto.Number,
                IsGood = pipeDto.IsGood,
                SteelGradeId = pipeDto.SteelGradeId,
                Size = pipeDto.Size,
                Weight = pipeDto.Weight
            };

            _context.Pipes.Add(pipe);
            await _context.SaveChangesAsync();

            pipe.SteelGrade = await _context.SteelGrades.FindAsync(pipe.SteelGradeId);

            pipeDto.Id = pipe.Id;
            pipeDto.SteelGradeName = pipe.SteelGrade.Name;

            return CreatedAtAction(nameof(GetPipe), new { id = pipe.Id }, pipeDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePipe(int id, [FromBody] PipeDTO pipeDto)
        {
            var pipe = await _context.Pipes
                .Include(p => p.PackagePipes)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pipe == null)
            {
                return NotFound();
            }

            // Проверка, не находится ли труба в пакете
            if (pipe.PackagePipes.Any())
            {
                return BadRequest("Нельзя редактировать трубу, которая находится в пакете");
            }

            // Проверка уникальности номера
            if (pipe.Number != pipeDto.Number && await _context.Pipes.AnyAsync(p => p.Number == pipeDto.Number))
            {
                return BadRequest("Труба с таким номером уже существует");
            }

            // Проверка существования марки стали
            if (!await _context.SteelGrades.AnyAsync(s => s.Id == pipeDto.SteelGradeId))
            {
                return BadRequest("Указанная марка стали не существует");
            }

            pipe.Number = pipeDto.Number;
            pipe.IsGood = pipeDto.IsGood;
            pipe.SteelGradeId = pipeDto.SteelGradeId;
            pipe.Size = pipeDto.Size;
            pipe.Weight = pipeDto.Weight;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePipe(int id)
        {
            var pipe = await _context.Pipes
                .Include(p => p.PackagePipes)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pipe == null)
            {
                return NotFound();
            }

            // Проверка, не находится ли труба в пакете
            if (pipe.PackagePipes.Any())
            {
                return BadRequest("Нельзя удалять трубу, которая находится в пакете");
            }

            _context.Pipes.Remove(pipe);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("summary")]
        public async Task<ActionResult<SummaryDTO>> GetSummary([FromQuery] bool? isGood)
        {
            var query = _context.Pipes.AsQueryable();

            if (isGood.HasValue)
            {
                query = query.Where(p => p.IsGood == isGood.Value);
            }

            var totalCount = await query.CountAsync();
            var goodCount = await query.Where(p => p.IsGood).CountAsync();
            var defectCount = await query.Where(p => !p.IsGood).CountAsync();
            var totalWeight = await query.SumAsync(p => p.Weight);

            return Ok(new SummaryDTO
            {
                TotalCount = totalCount,
                GoodCount = goodCount,
                DefectCount = defectCount,
                TotalWeight = totalWeight
            });
        }
    }
}


