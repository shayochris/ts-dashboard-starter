import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/dashboard')({
  component: DashboardHome,
})

function DashboardHome() {
  return <h1 className="text-xl font-semibold">Dashboard Home</h1>
}
