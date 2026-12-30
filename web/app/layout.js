import { Geist } from 'next/font/google';
import ViewToggle from '../components/ViewToggle';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const metadata = {
  title: 'Listenr',
  description: 'Someone to listen. When you need it.',
  manifest: '/listenr.webmanifest',
  icons: { icon: '/images/listenr/favicon-32.png', apple: '/images/listenr/apple-touch-icon.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}<ViewToggle /></body>
    </html>
  );
}
