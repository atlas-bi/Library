using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Atlas_Web.Contracts.Api.Profile;
using Atlas_Web.Models;
using Atlas_Web.Services;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace web.Tests.FunctionTests.Services;

public class ProfileApiServiceTests
{
    [Fact]
    public async Task Analytics_SqlServer_ReturnsSeededRunData()
    {
        var connectionString = System.Environment.GetEnvironmentVariable("ATLAS_TEST_SQLSERVER");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return;
        }

        var connection = new SqlConnectionStringBuilder(connectionString)
        {
            InitialCatalog = "AtlasProfileApiRegression",
        };
        var options = new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseSqlServer(connection.ConnectionString)
            .Options;
        await using var context = new Atlas_WebContext(options);
        await context.Database.EnsureDeletedAsync();
        await context.Database.EnsureCreatedAsync();

        var now = DateTime.Now.AddHours(-1);
        var user = new User { Username = "runner", FullnameCalc = "Run User" };
        var run = new ReportObjectRunData
        {
            RunDataId = "PROFILE-RUN-1",
            RunUser = user,
            RunStartTime = now,
            RunStartTime_Hour = new DateTime(now.Year, now.Month, now.Day, now.Hour, 0, 0),
            RunStartTime_Day = now.Date,
            RunStartTime_Month = new DateTime(now.Year, now.Month, 1),
            RunStartTime_Year = new DateTime(now.Year, 1, 1),
            RunDurationSeconds = 42,
            RunStatus = "Success",
            LastLoadDate = now,
        };
        context.ReportObjectRunDatas.Add(run);
        await context.SaveChangesAsync();
        var reportType = new ReportObjectType
        {
            Name = "Epic Report",
            ShortName = "epic",
            Visible = "Y",
        };
        context.ReportObjectTypes.Add(reportType);
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlRawAsync(
            """
            INSERT INTO dbo.ReportObject
                (ReportObjectBizKey, SourceServer, SourceDB, SourceTable, Name, EpicMasterFile, DefaultVisibilityYN, Availability, ReportObjectTypeID)
            VALUES
                ('PROFILE-REPORT-1', 'TestServer', 'TestDatabase', 'TestTable', 'Patient Flow', 'EAP', 'Y', 'Public', {0})
            """,
            reportType.ReportObjectTypeId
        );
        var report = await context.ReportObjects.SingleAsync(x => x.Name == "Patient Flow");
        var tag = new Tag { Name = "Analytics Certified" };
        context.Tags.Add(tag);
        await context.SaveChangesAsync();
        context.ReportTagLinks.Add(new ReportTagLink { ReportId = report.ReportObjectId, TagId = tag.TagId });
        await context.SaveChangesAsync();
        context.ReportObjectRunDataBridges.Add(new ReportObjectRunDataBridge
        {
            ReportObject = report,
            RunData = run,
            Runs = 3,
        });
        await context.SaveChangesAsync();

        var service = new ProfileApiService(
            context,
            new ConfigurationBuilder().AddInMemoryCollection().Build()
        );

        var request = new ProfileQueryRequestDto
        {
            Id = user.UserId,
            Type = "user",
            StartAt = -86400,
        };

        var caller = new ClaimsPrincipal(
            new ClaimsIdentity(new[] { new Claim("UserId", user.UserId.ToString()) }, "Test")
        );
        var chart = await service.GetChartAsync(caller, request, default);
        var users = await service.GetUsersAsync(caller, request, default);
        var reports = await service.GetReportsAsync(caller, request, default);
        var fails = await service.GetFailsAsync(caller, request, default);
        var filters = await service.GetFiltersAsync(caller, request, default);

        Assert.Equal(3, chart.Runs);
        Assert.Equal(1, chart.Users);
        Assert.Equal(42, chart.RunTime);
        Assert.Single(chart.History);
        Assert.Equal("Run User", Assert.Single(users).Key);
        Assert.Equal("Patient Flow", Assert.Single(reports).Key);
        Assert.Empty(fails);
        Assert.Equal("TestServer", Assert.Single(filters.Server).Value);
        Assert.Equal("TestDatabase", Assert.Single(filters.Database).Value);
        Assert.Equal("EAP", Assert.Single(filters.MasterFile).Value);
        Assert.Equal("Yes", Assert.Single(filters.Visible).Label);
        Assert.Equal("Y", Assert.Single(filters.Visible).Value);
        Assert.Equal("Analytics Certified", Assert.Single(filters.Certification).Value);
        Assert.Equal("Public", Assert.Single(filters.Availability).Value);
        Assert.Equal(reportType.ReportObjectTypeId.ToString(), Assert.Single(filters.ReportType).Value);
        Assert.Equal("Epic Report", Assert.Single(filters.ReportType).Label);
        Assert.Equal(3, Assert.Single(filters.Server).Count);
    }

    [Fact]
    public async Task GetRunList_ReturnsForwardSlashReportAndUserUrls()
    {
        var options = new DbContextOptionsBuilder<Atlas_WebContext>()
            .UseInMemoryDatabase("profile-run-list-urls")
            .Options;
        await using var context = new Atlas_WebContext(options);

        var now = DateTime.Now.AddHours(-1);
        var user = new User { Username = "runner", FullnameCalc = "Run User" };
        var reportType = new ReportObjectType
        {
            Name = "Epic Report",
            ShortName = "epic",
            Visible = "Y",
        };
        context.Users.Add(user);
        context.ReportObjectTypes.Add(reportType);
        await context.SaveChangesAsync();

        var report = new ReportObject
        {
            ReportObjectBizKey = "PROFILE-REPORT-URL",
            SourceServer = "TestServer",
            SourceDb = "TestDatabase",
            SourceTable = "TestTable",
            Name = "Patient Flow",
            DisplayTitle = "Patient Flow",
            EpicMasterFile = "EAP",
            DefaultVisibilityYn = "Y",
            Availability = "Public",
            ReportObjectTypeId = reportType.ReportObjectTypeId,
            ReportObjectType = reportType,
        };
        var run = new ReportObjectRunData
        {
            RunDataId = "PROFILE-RUN-URL",
            RunUser = user,
            RunUserId = user.UserId,
            RunStartTime = now,
            RunStartTime_Hour = new DateTime(now.Year, now.Month, now.Day, now.Hour, 0, 0),
            RunStartTime_Day = now.Date,
            RunStartTime_Month = new DateTime(now.Year, now.Month, 1),
            RunStartTime_Year = new DateTime(now.Year, 1, 1),
            RunDurationSeconds = 42,
            RunStatus = "Success",
            LastLoadDate = now,
        };
        context.ReportObjects.Add(report);
        context.ReportObjectRunDatas.Add(run);
        await context.SaveChangesAsync();
        context.ReportObjectRunDataBridges.Add(
            new ReportObjectRunDataBridge
            {
                ReportObject = report,
                ReportObjectId = report.ReportObjectId,
                RunData = run,
                RunId = run.RunDataId,
                Runs = 3,
                Inherited = 0,
            }
        );
        await context.SaveChangesAsync();

        var service = new ProfileApiService(
            context,
            new ConfigurationBuilder().AddInMemoryCollection().Build()
        );
        var caller = new ClaimsPrincipal(
            new ClaimsIdentity(new[] { new Claim("UserId", user.UserId.ToString()) }, "Test")
        );

        var userRuns = await service.GetRunListAsync(
            caller,
            user.UserId,
            "user",
            new List<int>(),
            default
        );
        var reportRuns = await service.GetRunListAsync(
            caller,
            report.ReportObjectId,
            "report",
            new List<int>(),
            default
        );

        Assert.Equal("/reports?id=" + report.ReportObjectId, Assert.Single(userRuns).Url);
        Assert.Equal("/users?id=" + user.UserId, Assert.Single(reportRuns).Url);
    }
}
