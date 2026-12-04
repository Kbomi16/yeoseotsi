import type { Metadata } from "next"

import "@workspace/ui/globals.css"
import QueryProvider from "@/components/QueryProvider"
import ThemeProvider from "@/components/ThemeProvider"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"
import AppSidebar from "@workspace/ui/components/layout/AppSidebar"
import { Toaster } from "@workspace/ui/components/sonner"
import GlobalModal from "@workspace/ui/components/common/GlobalModal"
import { BRAND_NAME, BRAND_TAGLINE } from "@workspace/shared"

export const metadata: Metadata = {
  title: `${BRAND_NAME} 관리자`,
  description: BRAND_TAGLINE,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning className="font-sans antialiased">
      <body>
        <ThemeProvider>
          <QueryProvider>
            <TooltipProvider>
              <SidebarProvider>
                <Toaster position="top-right" />
                <GlobalModal />
                <AppSidebar />
                <SidebarInset>
                  <main className="min-w-0 flex-1">{children}</main>
                </SidebarInset>
              </SidebarProvider>
            </TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
