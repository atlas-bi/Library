using Atlas_Web.Contracts.Api.Settings;

namespace Atlas_Web.Contracts.Api.Branding;

public sealed class BrandingDto
{
    public IReadOnlyList<SiteMessageDto> Messages { get; set; }
    public string BannerText { get; set; }
    public string GlobalCss { get; set; }
    public string Logo { get; set; }
}
