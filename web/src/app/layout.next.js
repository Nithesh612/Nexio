import '../index.css';

export const metadata = {
  metadataBase: new URL('https://nexio-hub.vercel.app'),
  title: 'Nexio Hub | Curated Bookmarks, AI Tools & Creative Assets',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  description:
    'Nexio Hub — The central bookmarks, AI tools, UI/UX design, and creative assets hub for modern creators, developers, and designers.',
  keywords: [
    'Nexio Hub',
    'AI tools',
    'bookmarks manager',
    'UI UX resources',
    'creative assets',
    'developer tools',
    'design inspiration',
  ],
  authors: [{ name: 'Nexio Hub' }],
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://nexio-hub.vercel.app/' },
  openGraph: {
    type: 'website',
    url: 'https://nexio-hub.vercel.app/',
    siteName: 'Nexio Hub',
    locale: 'en_US',
    title: 'Nexio Hub — Curated Bookmarks, AI Tools & Creative Assets',
    description:
      'Organize your links, discover top AI tools, UI/UX kits, and creative assets in one fast workspace.',
    images: [
      {
        url: 'https://nexio-hub.vercel.app/og-image.jpg',
        width: 1376,
        height: 768,
        type: 'image/jpeg',
        alt: 'Nexio Hub — Curated Bookmarks, AI Tools & Creative Assets',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexio Hub — Curated Bookmarks, AI Tools & Creative Assets',
    description:
      'Organize your links, discover top AI tools, UI/UX kits, and creative assets in one fast workspace.',
    images: ['https://nexio-hub.vercel.app/og-image.jpg'],
  },
  other: {
    rating: 'General',
    'geo.region': 'IN',
    'geo.placename': 'India',
  },
};

export const viewport = {
  themeColor: '#090d16',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
