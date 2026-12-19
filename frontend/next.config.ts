import path from 'node:path';
import type { NextConfig } from 'next';

const legacyReportObjectRoutes = [
    '/ReportObjects/Details',
    '/ReportObjects/Detials',
    '/reportobjects/details',
    '/reportobjects/detials',
];

const legacyPageRedirects = [
    { source: '/settings/roles', destination: '/settings#roles' },
    { source: '/settings/userroles', destination: '/settings#user-roles' },
    { source: '/settings/grouproles', destination: '/settings#user-groups' },
    { source: '/settings/search', destination: '/settings#search' },
    { source: '/settings/tags', destination: '/settings#meta-fields' },
    { source: '/analytics/visits', destination: '/analytics' },
    { source: '/analytics/trace', destination: '/analytics' },
    { source: '/analytics/error', destination: '/analytics' },
];

const nextConfig: NextConfig = {
    output: 'standalone',
    outputFileTracingRoot: path.join(__dirname, '..'),
    async redirects() {
        return [
            ...legacyReportObjectRoutes.map((source) => ({
                source,
                destination: '/reports',
                permanent: false,
            })),
            ...legacyPageRedirects.map((route) => ({
                ...route,
                permanent: false,
            })),
        ];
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
            {
                source: '/Data/Code',
                destination: `${normalized}/Data/Code`,
            },
        ];
    },
};

export default nextConfig;
