import { Space_Grotesk, JetBrains_Mono, Outfit } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata = {
  title: 'CosmiX AI — The Universe, Explained. Live.',
  description: 'Next-generation real-time sky intelligence platform. Explore stars, planets, satellites, and constellations with AI-powered explanations and gamified discovery.',
  keywords: 'astronomy, stars, planets, satellites, constellations, sky map, space, AI, real-time',
  openGraph: {
    title: 'CosmiX AI',
    description: 'The Universe, Explained. Live.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${outfit.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000005" />
      </head>
      <body>{children}</body>
    </html>
  );
}
