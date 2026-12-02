import type { Metadata, Viewport } from 'next';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1220' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hubcommunity.io'),
  title: 'Hub Community',
  description: 'A casa open source da sua comunidade',
  keywords: 'tecnologia, comunidades, eventos, programação, desenvolvimento',
  manifest: '/manifest.json',
  // icon.svg e apple-icon.png em src/app/ são achados pelo Next (Task 1.4); nada de icons aqui.
  openGraph: { images: ['/brand/escuro/hub-og-padrao-escuro-1200x630.png'] },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Hub Community',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};
