import { Geist, Lora } from 'next/font/google';
import ViewToggle from '../components/ViewToggle';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const lora = Lora({ subsets: ['latin'], variable: '--font-lora' });

export const metadata = {
  title: 'Listenr',
  description: 'Someone to listen. When you need it.',
  manifest: '/listenr.webmanifest',
  icons: { icon: '/images/listenr/favicon-32.png', apple: '/images/listenr/apple-touch-icon.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${lora.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}<ViewToggle /></body>
    </html>
  );
}
