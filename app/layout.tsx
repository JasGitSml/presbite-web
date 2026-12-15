import type { Metadata } from 'next';
import { Geist_Mono, Kanit } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/context/AppProviders';

const kanit = Kanit({
  variable: '--font-kanit',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'PRESBITE — A Bite Away From Class',
  description:
    'Campus food pickup and Bite Streak loyalty rewards platform for university students.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${kanit.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF8F5] text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
