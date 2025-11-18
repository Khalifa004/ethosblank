import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Ethos Dashboard',
  description: 'Clean, minimal dashboard UI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#f5f5f5] h-screen overflow-hidden">
        <main className="h-screen flex flex-col">
          {children}
        </main>
      </body>
    </html>
  )
}

