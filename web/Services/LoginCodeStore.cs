using System.Collections.Concurrent;
using System.Security.Cryptography;
using Microsoft.AspNetCore.WebUtilities;

namespace Atlas_Web.Services;

public sealed class LoginCodeStore
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(2);
    private readonly ConcurrentDictionary<string, Entry> _entries = new();

    public string Issue(string token)
    {
        var code = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        _entries[code] = new Entry(token, DateTimeOffset.UtcNow.Add(Lifetime));
        return code;
    }

    public bool TryConsume(string? code, out string token)
    {
        token = string.Empty;
        if (string.IsNullOrWhiteSpace(code))
        {
            return false;
        }

        if (!_entries.TryRemove(code, out var entry))
        {
            return false;
        }

        if (entry.ExpiresAt <= DateTimeOffset.UtcNow)
        {
            return false;
        }

        token = entry.Token;
        return true;
    }

    private sealed record Entry(string Token, DateTimeOffset ExpiresAt);
}
