using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PipeManager.Data;
using PipeManager.Models;
using PipeManager.Models.DTOs;

namespace PipeManager.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PackageController : ControllerBase
    {
        private readonly PipeDbContext _context;

        public PackageController(PipeDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PackageDTO>>> GetPackages()
        {
            var packages = await _context.Packages
                .Include(p => p.Pipes)
                    .ThenInclude(pp => pp.Pipe)
                        .ThenInclude(pipe => pipe.SteelGrade)
                .Select(p => new PackageDTO
                {
                    Id = p.Id,
                    Number = p.Number,
                    Date = p.Date,
                    Pipes = p.Pipes.Select(pp => new PipeDTO
                    {
                        Id = pp.Pipe.Id,
                        Number = pp.Pipe.Number,
                        IsGood = pp.Pipe.IsGood,
                        SteelGradeId = pp.Pipe.SteelGradeId,
                        SteelGradeName = pp.Pipe.SteelGrade.Name,
                        Size = pp.Pipe.Size,
                        Weight = pp.Pipe.Weight,
                        IsInPackage = true
                    }).ToList()
                })
                .ToListAsync();

            return Ok(packages);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PackageDTO>> GetPackage(int id)
        {
            var package = await _context.Packages
                .Include(p => p.Pipes)
                    .ThenInclude(pp => pp.Pipe)
                        .ThenInclude(pipe => pipe.SteelGrade)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (package == null)
            {
                return NotFound();
            }

            var packageDto = new PackageDTO
            {
                Id = package.Id,
                Number = package.Number,
                Date = package.Date,
                Pipes = package.Pipes.Select(pp => new PipeDTO
                {
                    Id = pp.Pipe.Id,
                    Number = pp.Pipe.Number,
                    IsGood = pp.Pipe.IsGood,
                    SteelGradeId = pp.Pipe.SteelGradeId,
                    SteelGradeName = pp.Pipe.SteelGrade.Name,
                    Size = pp.Pipe.Size,
                    Weight = pp.Pipe.Weight,
                    IsInPackage = true
                }).ToList()
            };

            return Ok(packageDto);
        }

        [HttpPost]
        public async Task<ActionResult<PackageDTO>> CreatePackage([FromBody] PackageDTO packageDto)
        {
            // Проверка уникальности номера
            if (await _context.Packages.AnyAsync(p => p.Number == packageDto.Number))
            {
                return BadRequest("Пакет с таким номером уже существует");
            }

            var package = new Package
            {
                Number = packageDto.Number,
                Date = packageDto.Date
            };

            _context.Packages.Add(package);
            await _context.SaveChangesAsync();

            packageDto.Id = package.Id;

            return CreatedAtAction(nameof(GetPackage), new { id = package.Id }, packageDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePackage(int id, [FromBody] PackageDTO packageDto)
        {
            var package = await _context.Packages.FirstOrDefaultAsync(p => p.Id == id);

            if (package == null)
            {
                return NotFound();
            }

            // Проверка уникальности номера
            if (package.Number != packageDto.Number && await _context.Packages.AnyAsync(p => p.Number == packageDto.Number))
            {
                return BadRequest("Пакет с таким номером уже существует");
            }

            package.Number = packageDto.Number;
            package.Date = packageDto.Date;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePackage(int id)
        {
            var package = await _context.Packages.FirstOrDefaultAsync(p => p.Id == id);

            if (package == null)
            {
                return NotFound();
            }

            _context.Packages.Remove(package);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{packageId}/pipes/{pipeId}")]
        public async Task<IActionResult> AddPipeToPackage(int packageId, int pipeId)
        {
            var package = await _context.Packages.Include(p => p.Pipes).FirstOrDefaultAsync(p => p.Id == packageId);
            var pipe = await _context.Pipes.FirstOrDefaultAsync(p => p.Id == pipeId);

            if (package == null || pipe == null)
            {
                return NotFound();
            }

            // Проверка, не находится ли труба уже в пакете
            if (await _context.PackagePipes.AnyAsync(pp => pp.PipeId == pipeId))
            {
                return BadRequest("Труба уже находится в пакете");
            }

            // Проверка, не добавлена ли труба уже в этот пакет
            if (package.Pipes.Any(pp => pp.PipeId == pipeId))
            {
                return BadRequest("Труба уже в этом пакете");
            }

            var packagePipe = new PackagePipe
            {
                PackageId = packageId,
                PipeId = pipeId
            };

            _context.PackagePipes.Add(packagePipe);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{packageId}/pipes/{pipeId}")]
        public async Task<IActionResult> RemovePipeFromPackage(int packageId, int pipeId)
        {
            var packagePipe = await _context.PackagePipes
                .FirstOrDefaultAsync(pp => pp.PackageId == packageId && pp.PipeId == pipeId);

            if (packagePipe == null)
            {
                return NotFound();
            }

            _context.PackagePipes.Remove(packagePipe);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}


