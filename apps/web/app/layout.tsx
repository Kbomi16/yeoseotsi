import { Geist, Geist_Mono } from 'next/font/google'

import '@workspace/ui/globals.css'
import QueryProvider from '@/components/QueryProvider'
import ThemeProvider from '@/components/ThemeProvider'
import { TooltipProvider } from '@workspace/ui/components/tooltip'
import { SidebarInset, SidebarProvider } from '@workspace/ui/components/sidebar'
import { cn } from '@workspace/ui/lib/utils'
import AppSidebar from '@workspace/ui/components/layout/AppSidebar'
import { Toaster } from '@workspace/ui/components/sonner'
import GlobalModal from '@workspace/ui/components/common/GlobalModal'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn(
        'antialiased',
        fontMono.variable,
        'font-sans',
        geist.variable,
      )}
    >
      <body>
        <ThemeProvider>
          <QueryProvider>
            <TooltipProvider>
              <SidebarProvider>
                <Toaster position="top-right" />
                <GlobalModal />
                <AppSidebar />
                <SidebarInset>
                  {/* <Header /> */}
                  <main className="min-w-0 flex-1">{children}</main>
                  {/* <Footer /> */}
                </SidebarInset>
              </SidebarProvider>
            </TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
