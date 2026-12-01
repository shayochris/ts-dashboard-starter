import { getLoggedInUser } from '#/api/auth/login'
import { AppSidebar } from '#/components/app-sidebar'
import { Separator } from '#/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { TooltipProvider } from '#/components/ui/tooltip'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'

// Reads the cookie written by sidebar.tsx (SIDEBAR_COOKIE_NAME = "sidebar_state")
const getSidebarState = createServerFn({ method: 'GET' }).handler(async () => {
  return getCookie('sidebar_state') !== 'false'
})

export const Route = createFileRoute('/_protected')({
  component: RouteComponent,
  beforeLoad: async () => {
    const [user, sidebarOpen] = await Promise.all([
      getLoggedInUser(),
      getSidebarState(),
    ])

    if (!user) {
      throw redirect({ to: '/login' })
    }

    return {
      user,
      sidebarOpen,
    }
  },
})

function RouteComponent() {
  const { user, sidebarOpen } = Route.useRouteContext()

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarOpen}>
        <AppSidebar user={user} />
        <SidebarInset>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
