using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Atlas_Web.Controllers.Api;
using Atlas_Web.Models;
using Atlas_Web.Services;
using ITfoxtec.Identity.Saml2.Schemas;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Negotiate;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Moq;
using Xunit;

namespace web.Tests.FunctionTests.Controllers;

public class AuthApiControllerTests
{
    [Fact]
    public async Task Login_UsesConfiguredDemoAdminUsername_WhenDemoModeIsEnabled()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 99,
                Username = "local-admin",
                FullnameCalc = "Local Admin",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "True"), ("DEMO_ADMIN_USERNAME", "local-admin")),
            codes: codes
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        var token = ReadIssuedToken(redirect, codes);
        var jwtToken = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.Equal(
            "local-admin",
            jwtToken.Claims.Single(c => c.Type == System.Security.Claims.ClaimTypes.Name).Value
        );
        Assert.Equal("99", jwtToken.Claims.Single(c => c.Type == "UserId").Value);
    }

    [Fact]
    public async Task Login_ReturnsNotFound_WhenConfiguredDemoUserDoesNotExist()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "True"), ("DEMO_ADMIN_USERNAME", "missing"))
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var notFound = Assert.IsType<NotFoundObjectResult>(result);
        Assert.Equal("Demo user 'missing' not found.", notFound.Value);
    }

    [Fact]
    public async Task Login_UsesDefaultRedirect_WhenReturnUrlIsMissing()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 7,
                Username = "Default",
                FullnameCalc = "Default User",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(context, BuildConfig(("Demo", "True")), codes: codes);

        var result = await controller.Login();

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.StartsWith("http://localhost:3000/auth/callback?code=", redirect.Url);
        Assert.DoesNotContain("token=", redirect.Url, StringComparison.OrdinalIgnoreCase);
        Assert.False(string.IsNullOrWhiteSpace(ReadIssuedToken(redirect, codes)));
    }

    [Theory]
    [InlineData("not-a-url")]
    [InlineData("http://evil.example.com/auth/callback")]
    public async Task Login_UsesDefaultRedirect_WhenReturnUrlIsUnsafe(string returnUrl)
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 7,
                Username = "Default",
                FullnameCalc = "Default User",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(context, BuildConfig(("Demo", "True")), codes: codes);

        var result = await controller.Login(returnUrl);

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.StartsWith("http://localhost:3000/auth/callback?code=", redirect.Url);
        Assert.DoesNotContain("token=", redirect.Url, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Login_ReturnsBadRequest_WhenDefaultCallbackPathIsMissing()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(
                ("Demo", "True"),
                ("Auth:DefaultCallbackPath", ""),
                ("Cors:AllowedOrigins:0", "http://localhost:3000")
            )
        );

        var result = await controller.Login();

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Auth:DefaultCallbackPath is not configured.", badRequest.Value);
    }

    [Fact]
    public async Task Login_ReturnsBadRequest_WhenNoAllowedOriginsConfigured()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(
                ("Demo", "True"),
                ("Cors:AllowedOrigins:0", ""),
                ("Auth:DefaultCallbackPath", "/auth/callback")
            )
        );

        var result = await controller.Login();

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("No allowed origins configured.", badRequest.Value);
    }

    [Fact]
    public async Task Login_ChallengesNegotiate_WhenDemoModeIsDisabledAndUserIsAnonymous()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False")),
            BuildPrincipal(isAuthenticated: false)
        );

        var result = await controller.Login();

        var challenge = Assert.IsType<ChallengeResult>(result);
        Assert.Equal(
            new[] { NegotiateDefaults.AuthenticationScheme },
            challenge.AuthenticationSchemes
        );
    }

    [Fact]
    public async Task Login_RedirectsToSaml_WhenDemoModeIsEnabledAndSamlIsConfigured()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 7,
                Username = "Default",
                FullnameCalc = "Default User",
            }
        );
        await context.SaveChangesAsync();

        var controller = BuildController(
            context,
            BuildConfig(("Demo", "True"), ("Saml2:Issuer", "atlas-library"))
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.Equal(
            "/Auth/Login?returnUrl=%2Fapi%2Fauth%2Flogin%3FreturnUrl%3Dhttp%253A%252F%252Flocalhost%253A3000%252Fauth%252Fcallback",
            redirect.Url
        );
    }

    [Fact]
    public async Task Login_RedirectsToSaml_WhenNonSamlIdentityIsAlreadyAuthenticated()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False"), ("Saml2:Issuer", "atlas-library")),
            BuildPrincipal(
                username: "RIVERSIDE\\chris",
                isAuthenticated: true,
                authenticationType: "Negotiate"
            )
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.StartsWith("/Auth/Login?returnUrl=", redirect.Url);
    }

    [Fact]
    public async Task Login_IssuesToken_WhenSamlSessionIsAuthenticated()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 42,
                Username = "saml.jackson@example.com",
                FullnameCalc = "Saml Jackson",
                Email = "saml.jackson@example.com",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "True"), ("Saml2:Issuer", "atlas-library")),
            codes: codes,
            principal: BuildPrincipal(
                userId: 42,
                username: "saml.jackson@example.com",
                fullname: "Saml Jackson",
                isAuthenticated: true,
                authenticationType: TokenValidationParameters.DefaultAuthenticationType
            )
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.StartsWith("http://localhost:3000/auth/callback?code=", redirect.Url);
        Assert.False(string.IsNullOrWhiteSpace(ReadIssuedToken(redirect, codes)));
    }

    [Fact]
    public async Task Login_IssuesTokenForWindowsUser_WhenStoredWithoutDomainPrefix()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 42,
                Username = "chris",
                FullnameCalc = "Chris",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False")),
            codes: codes,
            principal: BuildPrincipal(
                username: "RIVERSIDE\\chris",
                isAuthenticated: true,
                authenticationType: "Negotiate"
            )
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        var token = ReadIssuedToken(redirect, codes);
        var jwtToken = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.Equal("chris", jwtToken.Claims.Single(c => c.Type == ClaimTypes.Name).Value);
        Assert.Equal("42", jwtToken.Claims.Single(c => c.Type == "UserId").Value);
    }

    [Fact]
    public async Task Login_IssuesTokenForAuthenticatedUser_WhenDemoModeIsDisabled()
    {
        await using var context = CreateContext();
        context.Users.Add(
            new User
            {
                UserId = 42,
                Username = "saml-user",
                FullnameCalc = "Saml User",
                Email = "saml@example.com",
            }
        );
        await context.SaveChangesAsync();

        var codes = new LoginCodeStore();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False")),
            codes: codes,
            principal: BuildPrincipal(
                userId: 42,
                username: "saml-user",
                fullname: "Saml Principal",
                isAuthenticated: true
            )
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var redirect = Assert.IsType<RedirectResult>(result);
        var token = ReadIssuedToken(redirect, codes);
        var jwtToken = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.Equal("saml-user", jwtToken.Claims.Single(c => c.Type == ClaimTypes.Name).Value);
        Assert.Equal("Saml User", jwtToken.Claims.Single(c => c.Type == "Fullname").Value);
        Assert.Equal("42", jwtToken.Claims.Single(c => c.Type == "UserId").Value);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenAuthenticatedUserCannotBeResolved()
    {
        await using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False")),
            BuildPrincipal(userId: 404, username: "missing-user", isAuthenticated: true)
        );

        var result = await controller.Login("http://localhost:3000/auth/callback");

        var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
        Assert.Equal(
            "Authenticated user could not be resolved.",
            ReadProperty<string>(unauthorized.Value, "error")
        );
    }

    [Fact]
    public void Me_ReturnsCurrentUserClaims()
    {
        using var context = CreateContext();
        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False")),
            BuildPrincipal(
                userId: 42,
                username: "api-user",
                fullname: "Api User",
                isAuthenticated: true,
                permissions: new[] { "View Groups", "Edit Users" },
                roles: new[] { "Admin", "Editor" },
                adminEnabled: "Y"
            )
        );

        var result = controller.Me();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("api-user", ReadProperty<string>(ok.Value, "username"));
        Assert.Equal("Api User", ReadProperty<string>(ok.Value, "fullname"));
        Assert.Equal("42", ReadProperty<string>(ok.Value, "userId"));
        Assert.Equal(new[] { "Admin", "Editor" }, ReadProperty<string[]>(ok.Value, "roles"));
        Assert.Equal(
            new[] { "View Groups", "Edit Users" },
            ReadProperty<string[]>(ok.Value, "permissions")
        );
        Assert.True(ReadProperty<bool>(ok.Value, "adminEnabled"));
    }

    [Fact]
    public async Task LogoutGet_SignsOutSamlSessionAndRedirects()
    {
        await using var context = CreateContext();
        var auth = new Mock<IAuthenticationService>();
        auth.Setup(service =>
                service.SignOutAsync(
                    It.IsAny<HttpContext>(),
                    Saml2Constants.AuthenticationScheme,
                    It.IsAny<AuthenticationProperties>()
                )
            )
            .Returns(Task.CompletedTask);

        var controller = BuildController(
            context,
            BuildConfig(("Demo", "False"), ("Saml2:Issuer", "atlas-library"))
        );
        controller.HttpContext.RequestServices = new ServiceCollection()
            .AddSingleton(auth.Object)
            .BuildServiceProvider();

        var result = await controller.EndSession("http://localhost:3000/");

        var redirect = Assert.IsType<RedirectResult>(result);
        Assert.Equal("http://localhost:3000/", redirect.Url);
        auth.Verify(
            service =>
                service.SignOutAsync(
                    It.IsAny<HttpContext>(),
                    Saml2Constants.AuthenticationScheme,
                    It.IsAny<AuthenticationProperties>()
                ),
            Times.Once
        );
    }

    [Fact]
    public void Logout_ReturnsOkTrue()
    {
        using var context = CreateContext();
        var controller = BuildController(context, BuildConfig());

        var result = controller.Logout();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.True(ReadProperty<bool>(ok.Value, "ok"));
    }

    private static Atlas_WebContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new Atlas_WebContext(options);
    }

    private static string ReadIssuedToken(RedirectResult redirect, LoginCodeStore codes)
    {
        var target = new Uri(redirect.Url!, UriKind.Absolute);
        Assert.DoesNotContain("token=", target.Query, StringComparison.OrdinalIgnoreCase);
        var code = Microsoft
            .AspNetCore.WebUtilities.QueryHelpers.ParseQuery(target.Query)["code"]
            .Single();
        Assert.True(codes.TryConsume(code, out var token));
        Assert.False(codes.TryConsume(code, out _));
        return token;
    }

    private static AuthApiController BuildController(
        Atlas_WebContext context,
        IConfiguration config = null,
        ClaimsPrincipal principal = null,
        LoginCodeStore codes = null
    )
    {
        var controller = new AuthApiController(
            CreateJwtService(),
            context,
            config ?? BuildConfig(),
            codes ?? new LoginCodeStore()
        )
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = principal ?? BuildPrincipal(isAuthenticated: false),
                },
            },
            Url = BuildUrlHelper(),
        };

        return controller;
    }

    private static JwtTokenService CreateJwtService()
    {
        var signingKey = new SymmetricSecurityKey(
            System.Text.Encoding.UTF8.GetBytes(
                "test-jwt-secret-key-for-function-tests-32-chars-minimum"
            )
        );

        return new JwtTokenService(signingKey, "atlas-test-issuer", "atlas-test-audience");
    }

    private static IConfiguration BuildConfig(params (string Key, string Value)[] overrides)
    {
        var values = new Dictionary<string, string>
        {
            ["Demo"] = "True",
            ["DEMO_ADMIN_USERNAME"] = "Default",
            ["Cors:AllowedOrigins:0"] = "http://localhost:3000",
            ["Auth:DefaultCallbackPath"] = "/auth/callback",
            ["Jwt:Issuer"] = "atlas-test-issuer",
            ["Jwt:Audience"] = "atlas-test-audience",
        };

        foreach (var (key, value) in overrides)
        {
            values[key] = value;
        }

        return new ConfigurationBuilder().AddInMemoryCollection(values).Build();
    }

    private static ClaimsPrincipal BuildPrincipal(
        int userId = 0,
        string username = null,
        string fullname = null,
        bool isAuthenticated = false,
        string authenticationType = "TestAuth",
        IEnumerable<string> permissions = null,
        IEnumerable<string> roles = null,
        string adminEnabled = "N"
    )
    {
        var claims = new List<Claim>();

        if (username != null)
        {
            claims.Add(new Claim(ClaimTypes.Name, username));
        }

        if (fullname != null)
        {
            claims.Add(new Claim("Fullname", fullname));
        }

        if (userId != 0)
        {
            claims.Add(new Claim("UserId", userId.ToString()));
        }

        claims.Add(new Claim("AdminEnabled", adminEnabled));

        if (permissions != null)
        {
            claims.AddRange(permissions.Select(permission => new Claim("Permission", permission)));
        }

        if (roles != null)
        {
            claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));
        }

        var identity = isAuthenticated
            ? new ClaimsIdentity(claims, authenticationType)
            : new ClaimsIdentity();

        return new ClaimsPrincipal(identity);
    }

    private static IUrlHelper BuildUrlHelper()
    {
        var url = new Mock<IUrlHelper>();
        url.Setup(x => x.Content(It.IsAny<string>()))
            .Returns<string>(value => value.Replace("~/", "/"));
        return url.Object;
    }

    private static T ReadProperty<T>(object instance, string propertyName)
    {
        return (T)instance.GetType().GetProperty(propertyName)!.GetValue(instance)!;
    }
}
