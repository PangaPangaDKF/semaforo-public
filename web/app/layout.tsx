import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Manrope, Space_Grotesk } from 'next/font/google';
import './global.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--fuente-display',
  display: 'swap',
});

const cuerpo = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--fuente-cuerpo',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--fuente-mono',
  display: 'swap',
});

const titulo = 'Gecko Learn: learn to read any Solana token';
const descripcion =
  'Learn what the numbers behind a Solana token mean. Search any token, read 6 health bars, decide with your own agent rules, follow the creator and the top wallets, get alerts and sell with Jupiter. You sign; we never hold keys. Free, no subscription.';

const TEMA_INICIAL = `(function(){try{var t=localStorage.getItem('semaforo-tema');var d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.tema=(t==='oscuro'||t==='claro')?t:(d?'oscuro':'claro');}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL('https://semaforo-solana.vercel.app'),
  title: titulo,
  description: descripcion,
  openGraph: {
    title: titulo,
    description: descripcion,
    type: 'website',
    siteName: 'Gecko Learn',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: titulo,
    description: descripcion,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F9F5' },
    { media: '(prefers-color-scheme: dark)', color: '#0D1217' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-tema="claro" suppressHydrationWarning>
      <body
        className={`${display.variable} ${cuerpo.variable} ${mono.variable}`}
        style={{ margin: 0 }}
      >
        <script dangerouslySetInnerHTML={{ __html: TEMA_INICIAL }} />
        {children}
      </body>
    </html>
  );
}
