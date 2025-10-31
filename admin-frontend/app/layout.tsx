import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@kafka-ecommerce/ui-components';

export const metadata: Metadata = {
  title: 'Admin Portal - E-Commerce Platform',
  description: 'Admin dashboard for managing the e-commerce platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
