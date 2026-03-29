import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { AppSidebar } from "@/components/app-sidebar"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "SysAdmin Swiss Knife",
  description:
    "A comprehensive pentesting & sysadmin toolkit — subnetting, chmod, hash generators, payload builders, OSINT, and more.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SysAdmin Knife",
  },
}

export const viewport = {
  themeColor: "#00ff88",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex bg-background text-foreground">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden relative">
          {/* Subtle scanline effect */}
          <div className="pointer-events-none fixed inset-0 z-40 opacity-[0.015]" style={{
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,136,0.1) 2px, rgba(0,255,136,0.1) 4px)",
          }} />
          {children}
        </main>
      </body>
    </html>
  )
}
