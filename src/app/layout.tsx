import './globals.css';
import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import { PostHogProvider } from '@/components/PostHogProvider';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

function resolveAppBaseUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const raw =
    explicit?.trim() ||
    (vercelHost ? `https://${vercelHost.replace(/^https?:\/\//, '')}` : 'https://markwise.ai');
  try {
    return new URL(raw);
  } catch {
    return new URL('https://markwise.ai');
  }
}

const appBaseUrl = resolveAppBaseUrl();

export const metadata: Metadata = {
  metadataBase: appBaseUrl,
  title: 'Markwise | Enterprise Brand Governance',
  description:
    'Review marketing and corporate copy against your brand rules and approved evidence. Get clear explanations, suggested edits, and a traceable approval history.',
  openGraph: {
    title: 'Markwise | Enterprise Brand Governance',
    description:
      'Deterministic pre-publish review, causal explainability, and cryptographic brand audit trails for enterprise legal and marketing teams.',
    url: appBaseUrl.toString(),
    siteName: 'Markwise',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Markwise Enterprise AI Brand Governance Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Markwise | Enterprise Brand Governance',
    description:
      'Review marketing copy against brand rules and approved evidence with causal explainability.',
    images: ['/og-image.png'],
    creator: '@markwise',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased selection:bg-[#2E7D5B]/20 selection:text-[#1F2D27] dark:selection:bg-[#58C48F]/30 dark:selection:text-[#ECF4EF]">
        {/* Accessible Skip to Main Content Link for Keyboard and Screen Readers */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#2E7D5B] focus:text-white focus:font-semibold focus:text-sm focus:rounded-lg focus:shadow-xl focus:ring-2 focus:ring-[#58C48F] focus:outline-none transition-all"
        >
          Skip to main content
        </a>
        <PostHogProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
            {children}
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
