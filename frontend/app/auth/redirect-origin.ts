const internalHosts = new Set(['0.0.0.0', '127.0.0.1', 'localhost']);

function stripTrailingSlashes(value: string): string {
    let end = value.length;
    while (end > 0 && value.charCodeAt(end - 1) === 47) {
        end -= 1;
    }
    return value.slice(0, end);
}

export function getAuthRedirectOrigin(requestUrl: string): string {
    const configuredOrigin = process.env.AUTH_RETURN_URL_ORIGIN
        ? stripTrailingSlashes(process.env.AUTH_RETURN_URL_ORIGIN)
        : undefined;
    if (configuredOrigin) return configuredOrigin;

    const url = new URL(requestUrl);
    if (internalHosts.has(url.hostname)) {
        // Keep the active local port (e.g. 3001 from `pnpm frontend:dev`).
        const port = url.port || (url.protocol === 'https:' ? '443' : '80');
        const defaultHttpPort =
            (url.protocol === 'https:' && port === '443') ||
            (url.protocol === 'http:' && port === '80');
        return defaultHttpPort
            ? `http://localhost`
            : `http://localhost:${port}`;
    }

    return url.origin;
}
