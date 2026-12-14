import type { Metadata, Viewport } from 'next';
import { Inter, Jost, Space_Grotesk } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-poster',
});

export const metadata: Metadata = {
  title: 'Menu Digital',
  description: 'Cardápio digital otimizado para dispositivos móveis.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e0e10',
};

export default function DigitalMenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-PT" className={`${inter.variable} ${spaceGrotesk.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
