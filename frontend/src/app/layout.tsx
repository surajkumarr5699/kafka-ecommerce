import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'
import { AuthInitializer } from '@/components/auth/AuthInitializer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'E-Commerce Platform',
  description: 'Modern e-commerce platform with microservices architecture',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning={process.env.NODE_ENV === 'development'}>
      <body className={inter.className}>
        <AuthInitializer />
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
