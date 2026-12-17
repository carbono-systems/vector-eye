import type { Metadata } from 'next';
import './globals.css';
import { AppStateProvider } from '@/context/AppStateContext';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'VectorEye Studio — Multi-Tenant Training, Hierarchy Reports & AI Video Courses',
  description:
    'Enterprise multi-tenant LMS analytics across Tenant, Region, Branch, Team, and User with prompt-to-video course creation.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#0B0F19] text-slate-100 min-h-screen">
        <AppStateProvider>
          <AppShell>{children}</AppShell>
        </AppStateProvider>
      </body>
    </html>
  );
}
