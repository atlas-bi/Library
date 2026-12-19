namespace Atlas_Web.Services;

public static class ProfileRunListUrls
{
    public static string ForReport(int reportObjectId) => $"/reports?id={reportObjectId}";

    public static string ForUser(int userId) => $"/users?id={userId}";
}
