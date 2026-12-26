function hostFromOriginValue(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return null;

    try {
        const url = trimmed.includes('://')
            ? new URL(trimmed)
            : new URL(`https://${trimmed}`);
        return url.host || null;
    } catch {
        return null;
    }
}

function addHosts(hosts: Set<string>, value: string | undefined) {
    if (!value) return;
    for (const part of value.split(',')) {
        const host = hostFromOriginValue(part);
        if (host) hosts.add(host);
    }
}

type ServerActionOriginEnv = {
    SERVER_ACTIONS_ALLOWED_ORIGINS?: string;
    AUTH_RETURN_URL_ORIGIN?: string;
    NEXT_PUBLIC_API_URL?: string;
};

function currentOriginEnv(): ServerActionOriginEnv {
    return {
        SERVER_ACTIONS_ALLOWED_ORIGINS:
            process.env.SERVER_ACTIONS_ALLOWED_ORIGINS,
        AUTH_RETURN_URL_ORIGIN: process.env.AUTH_RETURN_URL_ORIGIN,
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    };
}

/** Public hosts allowed to invoke Next.js Server Actions behind IIS/ARR. */
export function getServerActionAllowedOrigins(
    env: ServerActionOriginEnv = currentOriginEnv(),
): string[] {
    const hosts = new Set<string>();
    addHosts(hosts, env.SERVER_ACTIONS_ALLOWED_ORIGINS);
    addHosts(hosts, env.AUTH_RETURN_URL_ORIGIN);
    addHosts(hosts, env.NEXT_PUBLIC_API_URL);
    return [...hosts];
}
