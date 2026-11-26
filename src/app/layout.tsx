import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Wordle',
  description: 'Wordle game built with Next.js and TDD',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
