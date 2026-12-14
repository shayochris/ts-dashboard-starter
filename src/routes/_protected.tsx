import { loggedInUserQueryOptions } from '#/api/auth/logged-in-user'
import { DashboardLayout } from '#/routes/_protected/-dashboard-layout'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'

// Reads the cookie written by sidebar.tsx (SIDEBAR_COOKIE_NAME = "sidebar_state")
const getSidebarState = createServerFn({ method: 'GET' }).handler(async () => {
  return getCookie('sidebar_state') !== 'false'
})

export const Route = createFileRoute('/_protected')({
  component: RouteComponent,
  beforeLoad: async ({ context: { queryClient } }) => {
    const [sidebarOpen, user] = await Promise.all([
      getSidebarState(),
      queryClient.query({
        ...loggedInUserQueryOptions(),
        staleTime: 'static',
      }),
    ])

    if (!user) {
      queryClient.clear()
      throw redirect({ to: '/login' })
    }

    return {
      sidebarOpen,
      user,
    }
  },
})

function RouteComponent() {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  )
}
