import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Office Surveillance Dashboard',
  description: 'Professional CCTV monitoring system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
