using Atlas_Web.Services;
using Xunit;

namespace web.Tests.FunctionTests.Services;

public class ProfileRunListUrlsTests
{
    [Fact]
    public void ForReport_UsesForwardSlashReportsPath()
    {
        Assert.Equal("/reports?id=16", ProfileRunListUrls.ForReport(16));
    }

    [Fact]
    public void ForUser_UsesForwardSlashUsersPath()
    {
        Assert.Equal("/users?id=1", ProfileRunListUrls.ForUser(1));
    }
}
