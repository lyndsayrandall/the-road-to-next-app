

import "./globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Suspense } from "react";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar/components/sidebar-server";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { WindowSessionGuardSlot } from "@/features/auth/components/window-session-guard-slot";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Road to Next Robin",
  description: "My cRobin Course Road to next",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("font-sans", inter.variable)}
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <NuqsAdapter>
          <ThemeProvider>
            <Suspense fallback={null}>
              <WindowSessionGuardSlot />
            </Suspense>

            <SidebarProvider defaultOpen={false}>
              {/* 1. Sidebar sits as the first child inside SidebarProvider */}
              <Suspense
                fallback={
                  <div className="hidden md:block w-[--sidebar-width-icon] border-r bg-secondary/20" />
                }
              >
                <Sidebar />
              </Suspense>

              {/* 2. SidebarInset replaces your <div className="flex h-screen..."> */}
              <SidebarInset className="flex h-screen flex-col overflow-hidden bg-secondary/20">
                <Suspense fallback={<div className="h-16 border-b" />}>
                  <Header />
                </Suspense>

                <main
                  className={cn( "flex flex-col flex-1 min-h-0",
                                 "overflow-y-auto overflow-x-hidden",
                                 "py-24 px-8"
                              )}>
                  {children}
                </main>
              </SidebarInset>
            </SidebarProvider>
            <Toaster expand={true} />
          </ThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
