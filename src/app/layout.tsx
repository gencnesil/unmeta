import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RetireOfflineCache } from '@/components/retire-offline-cache';

export const metadata: Metadata = {
  title: 'Unmeta',
  applicationName: 'Unmeta',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c0c0f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" data-theme="dark">
      <body>
        <RetireOfflineCache />
        {children}
      </body>
    </html>
  );
}
