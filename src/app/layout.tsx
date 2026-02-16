"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { AuthGuard } from "@/components/AuthGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { NotificationProvider } from "@/context/NotificationContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/setup";

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" />
        <title>RexHost | High-Performance Game Hosting</title>
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased flex bg-background text-foreground min-h-screen`}>
        <NotificationProvider>
          <AuthGuard>
            {!isAuthPage && <Sidebar />}
            <div className="flex-1 flex flex-col w-full overflow-x-hidden">
              {!isAuthPage && <Navbar />}
              <main className={`flex-1 ${!isAuthPage ? 'p-8' : ''}`}>
                {children}
              </main>
            </div>
          </AuthGuard>
        </NotificationProvider>
      </body>
    </html>
  );
}
