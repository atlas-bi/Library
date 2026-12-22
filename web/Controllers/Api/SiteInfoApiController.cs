using Atlas_Web.Contracts.Api.SiteInfo;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;

namespace Atlas_Web.Controllers.Api;

[ApiController]
[Route("api/site-info")]
[Authorize(AuthenticationSchemes = "Bearer")]
public sealed class SiteInfoApiController : ControllerBase
{
    private readonly IConfiguration _config;
    private readonly IMemoryCache _cache;

    public SiteInfoApiController(IConfiguration config, IMemoryCache cache)
    {
        _config = config;
        _cache = cache;
    }

    [HttpGet]
    public ActionResult<SiteInfoDto> Get()
    {
        var version = _cache.Get<string>("version");
        return Ok(
            new SiteInfoDto
            {
                OrgName = _config["AppSettings:org_name"]?.Trim() ?? "",
                FooterSubtitle = _config["footer:subtitle"]?.Trim() ?? "",
                Version = version?.Trim() ?? "",
            }
        );
    }
}
