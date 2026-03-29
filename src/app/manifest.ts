import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Pentester Swiss Knife',
    short_name: 'SysAdmin',
    description: 'A comprehensive pentesting & sysadmin toolkit.',
    start_url: '/',
    display: 'standalone',
    background_color: '#06060a',
    theme_color: '#00ff88',
    icons: [
      {
        src: '/icon-192x192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/icon-512x512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  }
}
