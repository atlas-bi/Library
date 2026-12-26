using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Security.Claims;
using System.Threading.Tasks;
using Atlas_Web.Controllers.Api;
using Atlas_Web.Contracts.Api.Settings;
using Atlas_Web.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Xunit;

namespace web.Tests.FunctionTests.Controllers;

public class SettingsApiControllerTests
{
    [Fact]
    public void SettingsApi_ExposesExpectedRoutes()
    {
        var methods = typeof(SettingsApiController).GetMethods(BindingFlags.Instance | BindingFlags.Public);

        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "site-messages");
        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "search");
        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "permissions");
        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "roles");
        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "role-options");
        Assert.Contains(methods, method => method.GetCustomAttribute<HttpGetAttribute>()?.Template == "tags/{type}");
    }

    [Fact]
    public async Task SiteMessages_ReadAndWriteUsesMsgSettingsOnly()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        context.GlobalSiteSettings.AddRange(
            new GlobalSiteSetting { Id = 1, Name = "msg", Value = "1", Description = "Welcome" },
            new GlobalSiteSetting { Id = 2, Name = "global_css", Value = "body{}" });
        await context.SaveChangesAsync();
        var controller = BuildController(context, "Manage Global Site Settings");

        var before = Assert.IsType<OkObjectResult>((await controller.GetSiteMessages()).Result);
        Assert.Single(Assert.IsAssignableFrom<IReadOnlyList<SiteMessageDto>>(before.Value));

        var created = Assert.IsType<OkObjectResult>((await controller.AddSiteMessage(
            new SiteMessageRequestDto { Value = "2", Description = "Updated" })).Result);
        Assert.Equal("2", Assert.IsType<SiteMessageDto>(created.Value).Value);
        Assert.Equal(2, await context.GlobalSiteSettings.CountAsync(x => x.Name == "msg"));
    }

    [Fact]
    public async Task Permissions_ReturnsOrderedListFromDatabase()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        context.RolePermissions.AddRange(
            new RolePermission { RolePermissionsId = 2, Name = "Create Parameters" },
            new RolePermission { RolePermissionsId = 1, Name = "Approve Terms" });
        await context.SaveChangesAsync();
        var controller = BuildController(context, "Edit Role Permissions");

        var result = Assert.IsType<OkObjectResult>((await controller.GetPermissions()).Result);
        var permissions = Assert.IsAssignableFrom<IReadOnlyList<PermissionDto>>(result.Value);

        Assert.Equal(2, permissions.Count);
        Assert.Equal("Approve Terms", permissions[0].Name);
        Assert.Equal("Create Parameters", permissions[1].Name);
    }

    [Fact]
    public async Task SiteMessageWriteRequiresPermission()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var controller = BuildController(context);

        var result = await controller.AddSiteMessage(new SiteMessageRequestDto { Value = "1" });

        Assert.IsType<ForbidResult>(result.Result);
    }

    [Fact]
    public async Task SettingsGets_RequireTheMatchingWritePermission()
    {
        await using var context = new Atlas_WebContext(new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var denied = BuildController(context);
        Assert.IsType<ForbidResult>((await denied.GetSiteMessages()).Result);
        Assert.IsType<ForbidResult>((await denied.GetEtl()).Result);
        Assert.IsType<ForbidResult>(await denied.GetDefaultEtl());
        Assert.IsType<ForbidResult>((await denied.GetTheme()).Result);
        Assert.IsType<ForbidResult>((await denied.GetSearch()).Result);
        Assert.IsType<ForbidResult>((await denied.GetPermissions()).Result);
        Assert.IsType<ForbidResult>((await denied.GetRoles()).Result);
        Assert.IsType<ForbidResult>((await denied.GetRoleOptions()).Result);
        Assert.IsType<ForbidResult>((await denied.GetUserRoles()).Result);
        Assert.IsType<ForbidResult>((await denied.GetGroupRoles()).Result);
        Assert.IsType<ForbidResult>((await denied.GetTags("tags")).Result);

        Assert.IsType<OkObjectResult>((await BuildController(context, "Manage Global Site Settings").GetSiteMessages()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Manage Global Site Settings").GetEtl()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Manage Global Site Settings").GetTheme()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Manage Global Site Settings").GetSearch()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Edit Role Permissions").GetPermissions()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Edit Role Permissions").GetRoles()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Edit User Permissions").GetRoleOptions()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Edit User Permissions").GetUserRoles()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Edit Group Permissions").GetGroupRoles()).Result);
        Assert.IsType<OkObjectResult>((await BuildController(context, "Create Parameters").GetTags("tags")).Result);
    }

    private static SettingsApiController BuildController(Atlas_WebContext context, params string[] permissions)
    {
        return new SettingsApiController(context, new MemoryCache(new MemoryCacheOptions()), null!)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = new ClaimsPrincipal(new ClaimsIdentity(
                        permissions.Select(x => new Claim("Permission", x)), "Test"))
                }
            }
        };
    }
}
