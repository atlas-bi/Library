using Atlas_Web.Contracts.Api.Branding;
using Atlas_Web.Contracts.Api.Settings;
using Atlas_Web.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Atlas_Web.Controllers.Api;

[ApiController]
[Route("api/branding")]
[Authorize(AuthenticationSchemes = "Bearer")]
public sealed class BrandingApiController : ControllerBase
{
    private readonly Atlas_WebContext _context;
    private readonly IMemoryCache _cache;
    private readonly IConfiguration _configuration;

    public BrandingApiController(Atlas_WebContext context, IMemoryCache cache, IConfiguration configuration)
    {
        _context = context;
        _cache = cache;
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<ActionResult<BrandingDto>> GetBranding(CancellationToken cancellationToken = default)
    {
        var messages = await _context.GlobalSiteSettings
            .Where(x => x.Name == "msg")
            .Select(x => new SiteMessageDto { Id = x.Id, Value = x.Value, Description = x.Description })
            .ToListAsync(cancellationToken);

        var globalCss = _cache.Get<string>("global_css");
        if (string.IsNullOrWhiteSpace(globalCss))
        {
            globalCss = await _context.GlobalSiteSettings
                .Where(x => x.Name == "global_css")
                .Select(x => x.Value)
                .FirstOrDefaultAsync(cancellationToken);
        }

        return Ok(new BrandingDto
        {
            Messages = messages,
            BannerText = _configuration["banner_text:site_message"],
            GlobalCss = globalCss,
            Logo = _cache.Get<string>("logo"),
        });
    }
}
