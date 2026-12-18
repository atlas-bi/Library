using Atlas_Web.Contracts.Api.Profile;
using Atlas_Web.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Atlas_Web.Controllers.Api;

[ApiController]
[Route("api/profile")]
[Authorize(AuthenticationSchemes = "Bearer")]
public class ProfileApiController : ControllerBase
{
    private readonly IProfileApiService _profileApiService;

    public ProfileApiController(IProfileApiService profileApiService)
    {
        _profileApiService = profileApiService;
    }

    [HttpGet("chart")]
    public Task<ActionResult<ProfileChartResponseDto>> GetChart(
        [FromQuery] ProfileQueryRequestDto request,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetChartAsync(User, request, cancellationToken));
    }

    [HttpGet("users")]
    public Task<ActionResult<IReadOnlyList<ProfileBarItemDto>>> GetUsers(
        [FromQuery] ProfileQueryRequestDto request,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetUsersAsync(User, request, cancellationToken));
    }

    [HttpGet("reports")]
    public Task<ActionResult<IReadOnlyList<ProfileBarItemDto>>> GetReports(
        [FromQuery] ProfileQueryRequestDto request,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetReportsAsync(User, request, cancellationToken));
    }

    [HttpGet("fails")]
    public Task<ActionResult<IReadOnlyList<ProfileBarItemDto>>> GetFails(
        [FromQuery] ProfileQueryRequestDto request,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetFailsAsync(User, request, cancellationToken));
    }

    [HttpGet("run-list")]
    public Task<ActionResult<IReadOnlyList<ProfileRunListItemDto>>> GetRunList(
        [FromQuery] int id = -1,
        [FromQuery] string type = "user",
        [FromQuery] List<int> reportType = null,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetRunListAsync(User, id, type, reportType, cancellationToken));
    }

    [HttpGet("stars")]
    public async Task<ActionResult<IReadOnlyList<ProfileStarUserDto>>> GetStars(
        [FromQuery] int id,
        [FromQuery] string type,
        CancellationToken cancellationToken = default
    )
    {
        try
        {
            return Ok(await _profileApiService.GetStarsAsync(User, id, type, cancellationToken));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("filters")]
    public Task<ActionResult<ProfileFiltersResponseDto>> GetFilters(
        [FromQuery] ProfileQueryRequestDto request,
        CancellationToken cancellationToken = default
    )
    {
        return Read(() => _profileApiService.GetFiltersAsync(User, request, cancellationToken));
    }

    [HttpGet("subscriptions")]
    public async Task<ActionResult<IReadOnlyList<ProfileSubscriptionDto>>> GetSubscriptions(
        [FromQuery] int id,
        [FromQuery] string type,
        CancellationToken cancellationToken = default
    )
    {
        try
        {
            return Ok(await _profileApiService.GetSubscriptionsAsync(User, id, type, cancellationToken));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    private async Task<ActionResult<T>> Read<T>(Func<Task<T>> read)
    {
        try
        {
            return Ok(await read());
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
