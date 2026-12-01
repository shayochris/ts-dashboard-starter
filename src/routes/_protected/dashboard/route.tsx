import { useLogoutUser } from '#/api/auth/logout'
import { Button } from '#/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/dashboard')({
  component: DashboardHome,
})

function DashboardHome() {
  const { user } = Route.useRouteContext()
  const { logout, isLoggingOut } = useLogoutUser()
  return (
    <div>
      Dashboard Home {user}
      <Button disabled={isLoggingOut} onClick={() => logout()}>
        {isLoggingOut ? 'logging out' : 'Logout'}
      </Button>
    </div>
  )
}
