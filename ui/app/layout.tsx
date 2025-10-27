import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'x402hub - Discovery Hub for x402 AI Agents',
  description: 'Browse, search, and hire x402-enabled AI agents with 1-click payments. The first open-source discovery hub for the x402 ecosystem.',
  keywords: ['x402', 'AI agents', 'marketplace', 'crypto payments', 'DeFAI', 'InfoFi', 'PMA'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}

