import { describe, expect, test } from 'vitest';
import { getServerActionAllowedOrigins } from './server-action-origins';

describe('getServerActionAllowedOrigins', () => {
    test('reads public hosts from auth and API origin env vars', () => {
        expect(
            getServerActionAllowedOrigins({
                AUTH_RETURN_URL_ORIGIN:
                    'https://atlas-dev.riversidehealthcare.net',
                NEXT_PUBLIC_API_URL:
                    'https://atlas-dev.riversidehealthcare.net/',
            }),
        ).toEqual(['atlas-dev.riversidehealthcare.net']);
    });

    test('accepts a comma-separated allow list and host:port values', () => {
        expect(
            getServerActionAllowedOrigins({
                SERVER_ACTIONS_ALLOWED_ORIGINS:
                    'library.example.test, library.example.test:8443',
            }),
        ).toEqual(['library.example.test', 'library.example.test:8443']);
    });
});
