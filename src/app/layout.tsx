import './globals.css';
import type { Metadata } from 'next';
import { siteConfig } from '@/content/config';
import CustomCursor from '@/components/hud/CustomCursor';
import CommandPalette from '@/components/hud/CommandPalette';
import AgenticBuildStage from '@/components/hud/AgenticBuildStage';
import OperatingSystemNav from '@/components/hud/OperatingSystemNav';
import SmoothScrollProvider from '@/components/hud/SmoothScrollProvider';

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.title}`,
  description: siteConfig.tagline,
  keywords: [
    'Shivansh Pandey',
    'Web Developer',
    'Frontend Developer',
    'Computer Science',
    'Awwwards Portfolio'
  ],
  authors: [{ name: siteConfig.name }],
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.tagline,
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#060606] text-[#F7F7F7] font-sans antialiased overflow-x-hidden">
        <SmoothScrollProvider />
        <AgenticBuildStage />
        <CustomCursor />
        <CommandPalette />
        <OperatingSystemNav />
        {children}
      </body>
    </html>
  );
}
