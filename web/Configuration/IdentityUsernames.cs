namespace Atlas_Web.Configuration;

public static class IdentityUsernames
{
    public static IEnumerable<string> Candidates(string identity)
    {
        if (string.IsNullOrWhiteSpace(identity))
        {
            yield break;
        }

        yield return identity;

        var slash = identity.LastIndexOf('\\');
        if (slash >= 0 && slash < identity.Length - 1)
        {
            var account = identity[(slash + 1)..];
            if (!string.Equals(account, identity, StringComparison.Ordinal))
            {
                yield return account;
            }
        }
    }
}
