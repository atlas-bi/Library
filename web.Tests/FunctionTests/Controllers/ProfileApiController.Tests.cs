using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Atlas_Web.Contracts.Api.Profile;
using Atlas_Web.Controllers.Api;
using Atlas_Web.Models;
using Atlas_Web.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace web.Tests.FunctionTests.Controllers;

public class ProfileApiControllerTests
{
    [Theory]
    [InlineData("stars")]
    [InlineData("subscriptions")]
    public async Task InvalidRelationshipType_ReturnsBadRequest(string endpoint)
    {
        var options = new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase($"profile-invalid-{endpoint}")
            .Options;
        await using var context = new Atlas_WebContext(options);
        var service = new ProfileApiService(
            context,
            new ConfigurationBuilder().AddInMemoryCollection().Build()
        );
        var controller = ControllerFor(service, 1);

        IActionResult result;
        if (endpoint == "stars")
        {
            result = (await controller.GetStars(1, "user")).Result;
        }
        else
        {
            result = (await controller.GetSubscriptions(1, "user")).Result;
        }

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task ProfileReads_ForbidOtherUsersAndGroupsWithoutPermission()
    {
        var options = new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase("profile-permissions")
            .Options;
        await using var context = new Atlas_WebContext(options);
        var service = new ProfileApiService(
            context,
            new ConfigurationBuilder().AddInMemoryCollection().Build()
        );
        var denied = ControllerFor(service, 2);
        var otherUser = new ProfileQueryRequestDto { Id = 9, Type = "user" };

        Assert.IsType<ForbidResult>((await denied.GetChart(otherUser)).Result);
        Assert.IsType<ForbidResult>((await denied.GetUsers(otherUser)).Result);
        Assert.IsType<ForbidResult>((await denied.GetReports(otherUser)).Result);
        Assert.IsType<ForbidResult>((await denied.GetFails(otherUser)).Result);
        Assert.IsType<ForbidResult>((await denied.GetFilters(otherUser)).Result);
        Assert.IsType<ForbidResult>((await denied.GetRunList(9, "user")).Result);
        Assert.IsType<ForbidResult>((await denied.GetStars(9, "user")).Result);
        Assert.IsType<ForbidResult>((await denied.GetSubscriptions(9, "user")).Result);
        Assert.IsType<BadRequestObjectResult>((await denied.GetStars(2, "user")).Result);
        Assert.IsType<BadRequestObjectResult>(
            (await ControllerFor(service, 2, "View Other User").GetStars(9, "user")).Result
        );
        Assert.IsType<ForbidResult>((await denied.GetStars(3, "group")).Result);
        Assert.IsType<BadRequestObjectResult>(
            (await ControllerFor(service, 2, "View Groups").GetStars(3, "group")).Result
        );
        Assert.IsType<BadRequestObjectResult>((await denied.GetStars(4, "report")).Result);
    }

    private static ProfileApiController ControllerFor(
        ProfileApiService service,
        int userId,
        params string[] permissions
    )
    {
        var claims = new List<Claim> { new("UserId", userId.ToString()) };
        foreach (var permission in permissions)
        {
            claims.Add(new Claim("Permission", permission));
        }

        return new ProfileApiController(service)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = new ClaimsPrincipal(new ClaimsIdentity(claims, "Test")),
                },
            },
        };
    }
}
