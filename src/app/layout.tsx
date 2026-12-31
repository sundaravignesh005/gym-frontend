import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import AppShell from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'SmartERP • Executive Gym Business Suite',
  description: 'Multi-role Gym Business Management ERP with CRM, Billing, Payroll & AI Intelligence',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
