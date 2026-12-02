import { useLogoutUser } from '#/api/auth/logout'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '#/components/ui/sidebar'
import { Link, useRouteContext } from '@tanstack/react-router'
import type { LinkOptions } from '@tanstack/react-router'
import { ChevronsUpDown, Loader2, LogOut, User2Icon } from 'lucide-react'
import { Fragment } from 'react'
import type { ReactNode } from 'react'

type SidebarUser = {
  name: string
  email?: string
  avatar?: string
}

type UserMenuItem = {
  title: string
  icon: ReactNode
  link: LinkOptions
}

// Each inner array is a section; a separator is rendered between sections.
// "Log out" is always added as the last item.
const USER_MENU: UserMenuItem[][] = [
  [{ title: 'Profile', icon: <User2Icon />, link: { to: '/home' } }],
]

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function UserSummary({ user }: { user: SidebarUser }) {
  return (
    <>
      <Avatar className="size-8 rounded-full">
        {user.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
        <AvatarFallback className="rounded-lg">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        {user.email && (
          <span className="truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        )}
      </div>
    </>
  )
}

export function NavUser() {
  const { isMobile } = useSidebar()
  const { logout, isLoggingOut } = useLogoutUser()

  const { user } = useRouteContext({ from: '/_protected' })

  const navUser = {
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <UserSummary user={navUser} />
            <ChevronsUpDown className="ml-auto size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
            className="w-auto min-w-56 rounded-lg"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 px-1 py-1.5 font-normal text-foreground">
                <UserSummary user={navUser} />
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            {USER_MENU.map((section, index) => (
              <Fragment key={index}>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {section.map((item) => (
                    <DropdownMenuItem
                      key={item.title}
                      render={<Link {...item.link} />}
                    >
                      {item.icon}
                      {item.title}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </Fragment>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuItem
              closeOnClick={false}
              disabled={isLoggingOut}
              onClick={() => logout()}
            >
              {isLoggingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
              {isLoggingOut ? 'Logging out…' : 'Log out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
