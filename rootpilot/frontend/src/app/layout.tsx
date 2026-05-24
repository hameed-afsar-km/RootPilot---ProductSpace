import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import Sidebar from '@/components/layout/Sidebar';
import TopNav from '@/components/layout/TopNav';

export const metadata: Metadata = {
  title: 'RootPilot — AI Incident Intelligence Copilot',
  description: 'AI-powered observability and incident analysis platform for modern engineering teams.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="text-slate-200 font-sans antialiased" style={{ background: 'linear-gradient(135deg, #0a0a12 0%, #0f0f1a 30%, #141425 60%, #0d0d1a 100%)', backgroundAttachment: 'fixed' }}>
        <Providers>
          <Sidebar />
          <TopNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
