import path from 'node:path';
import type { NextConfig } from 'next';
import { getServerActionAllowedOrigins } from './lib/server-action-origins';

const legacyReportObjectRoutes = [
    '/ReportObjects/Details',
    '/ReportObjects/Detials',
    '/reportobjects/details',
    '/reportobjects/detials',
];

const nextConfig: NextConfig = {
    output: 'standalone',
    outputFileTracingRoot: path.join(__dirname, '..'),
    experimental: {
        serverActions: {
            allowedOrigins: getServerActionAllowedOrigins(),
        },
    },
    async redirects() {
        return legacyReportObjectRoutes.map((source) => ({
            source,
            destination: '/reports',
            permanent: false,
        }));
    },
    async rewrites() {
        const apiBase = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
        if (!apiBase) return [];
        const normalized = apiBase.replace(/\/+$/, '');
        const legacyAssetRoutes = [
            '/css/:path*',
            '/js/:path*',
            '/font/:path*',
            '/img/:path*',
        ];

        return [
            {
                source: '/api/:path((?!home(?:/|$)).*)',
                destination: `${normalized}/api/:path*`,
            },
            {
                source: '/Auth/:path*',
                destination: `${normalized}/Auth/:path*`,
            },
            {
                source: '/metadata',
                destination: `${normalized}/Metadata`,
            },
            {
                source: '/Metadata',
                destination: `${normalized}/Metadata`,
            },
            ...legacyAssetRoutes.map((route) => ({
                source: route,
                destination: `${normalized}${route}`,
            })),
        ];
    },
};

export default nextConfig;
