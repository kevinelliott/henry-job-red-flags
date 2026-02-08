import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Is This Job Posting a Red Flag? 🚩',
  description: 'Paste any job posting and get a brutally honest red flag analysis. Built by Henry the Great.',
  openGraph: {
    title: 'Is This Job Posting a Red Flag? 🚩',
    description: 'Paste any job posting and get a brutally honest red flag analysis.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Is This Job Posting a Red Flag? 🚩',
    description: 'Paste any job posting and get a brutally honest red flag analysis.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
