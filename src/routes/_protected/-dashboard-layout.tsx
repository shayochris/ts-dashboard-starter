import { AppSidebar } from '#/components/app-sidebar'
import type { SidebarLink } from '#/components/app-sidebar'
import { Separator } from '#/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { useRouteContext } from '@tanstack/react-router'
import { LayoutDashboardIcon, ShoppingBag } from 'lucide-react'
import type { FC, ReactNode } from 'react'

const sidebarLinks: SidebarLink[] = [
  {
    title: 'Home',
    link: { to: '/home' },
    icon: <LayoutDashboardIcon />,
  },
  {
    title: 'Products',
    link: { to: '/products' },
    icon: <ShoppingBag />,
  },
]

export const DashboardLayout: FC<{ children: ReactNode }> = ({ children }) => {
  const { sidebarOpen } = useRouteContext({ from: '/_protected' })

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <AppSidebar links={sidebarLinks} />
      <SidebarInset className="bg-page">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
