using System.Collections.Generic;
using Atlas_Web.Contracts.Api.SiteInfo;
using Atlas_Web.Controllers.Api;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace web.Tests.FunctionTests.Controllers;

public class SiteInfoApiControllerTests
{
    [Fact]
    public void Get_ReturnsOrgSubtitleAndCachedVersion()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(
                new Dictionary<string, string>
                {
                    ["AppSettings:org_name"] = "Example Healthcare",
                    ["footer:subtitle"] = "Atlas was created by the Riverside Healthcare Analytics team.",
                }
            )
            .Build();
        var cache = new MemoryCache(new MemoryCacheOptions());
        cache.Set("version", "3.15.2");
        var controller = new SiteInfoApiController(config, cache);

        var result = Assert.IsType<OkObjectResult>(controller.Get().Result);
        var payload = Assert.IsType<SiteInfoDto>(result.Value);

        Assert.Equal("Example Healthcare", payload.OrgName);
        Assert.Equal(
            "Atlas was created by the Riverside Healthcare Analytics team.",
            payload.FooterSubtitle
        );
        Assert.Equal("3.15.2", payload.Version);
    }

    [Fact]
    public void Get_OmitsBlankVersionAndSubtitle()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(
                new Dictionary<string, string> { ["AppSettings:org_name"] = "  Atlas Org  " }
            )
            .Build();
        var controller = new SiteInfoApiController(config, new MemoryCache(new MemoryCacheOptions()));

        var result = Assert.IsType<OkObjectResult>(controller.Get().Result);
        var payload = Assert.IsType<SiteInfoDto>(result.Value);

        Assert.Equal("Atlas Org", payload.OrgName);
        Assert.Equal("", payload.FooterSubtitle);
        Assert.Equal("", payload.Version);
    }
}
