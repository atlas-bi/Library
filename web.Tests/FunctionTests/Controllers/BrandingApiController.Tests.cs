using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Atlas_Web.Contracts.Api.Branding;
using Atlas_Web.Controllers.Api;
using Atlas_Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace web.Tests.FunctionTests.Controllers;

public class BrandingApiControllerTests
{
    [Fact]
    public async Task GetBranding_ReturnsMessagesCssLogoAndBannerWithoutSettingsPermission()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        context.GlobalSiteSettings.AddRange(
            new GlobalSiteSetting { Id = 1, Name = "msg", Value = null, Description = "Welcome everyone" },
            new GlobalSiteSetting { Id = 2, Name = "msg", Value = "12", Description = "URL notice" },
            new GlobalSiteSetting { Id = 3, Name = "global_css", Value = "body{background:pink}" });
        await context.SaveChangesAsync();

        var cache = new MemoryCache(new MemoryCacheOptions());
        cache.Set("logo", "data:image/png;base64,abc");
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string>
            {
                ["banner_text:site_message"] = "Config banner",
            })
            .Build();

        var controller = new BrandingApiController(context, cache, config);
        var result = Assert.IsType<OkObjectResult>((await controller.GetBranding()).Result);
        var branding = Assert.IsType<BrandingDto>(result.Value);

        Assert.Equal(2, branding.Messages.Count);
        Assert.Contains(branding.Messages, message => message.Description == "Welcome everyone" && message.Value == null);
        Assert.Contains(branding.Messages, message => message.Value == "12");
        Assert.Equal("body{background:pink}", branding.GlobalCss);
        Assert.Equal("data:image/png;base64,abc", branding.Logo);
        Assert.Equal("Config banner", branding.BannerText);
    }

    [Fact]
    public async Task GetBranding_PrefersCachedGlobalCss()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        context.GlobalSiteSettings.Add(new GlobalSiteSetting { Id = 1, Name = "global_css", Value = "from-db" });
        await context.SaveChangesAsync();

        var cache = new MemoryCache(new MemoryCacheOptions());
        cache.Set("global_css", "from-cache");
        var controller = new BrandingApiController(context, cache, new ConfigurationBuilder().Build());

        var branding = Assert.IsType<BrandingDto>(
            Assert.IsType<OkObjectResult>((await controller.GetBranding()).Result).Value);

        Assert.Equal("from-cache", branding.GlobalCss);
        Assert.Empty(branding.Messages);
        Assert.Null(branding.Logo);
    }
}
