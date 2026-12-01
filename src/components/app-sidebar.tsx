import { useLogoutUser } from '#/api/auth/logout'
import { cn } from '#/lib/utils'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from '#/components/ui/sidebar'
import { Link, useMatchRoute } from '@tanstack/react-router'
import type { LinkOptions } from '@tanstack/react-router'
import { ChevronRight, LogOut } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

export type SidebarLinkItem = {
  title: string
  icon: ReactNode
  link: LinkOptions
}

export type SidebarSubMenu = {
  title: string
  icon: ReactNode
  subMenus: SidebarLinkItem[]
}

export type SidebarLink = SidebarLinkItem | SidebarSubMenu

export type SidebarLinkGroup = {
  group: string
  items: SidebarLink[]
}

// Shared size for top-level items (collapsed mode overrides it with size-8 p-2)
const menuButtonClass = 'h-9 rounded-lg px-3 text-[13px]'

// When a parent's submenu is open, only the active child gets the tinted background;
// the parent keeps the blue text. Closed or collapsed to icons, the parent shows it.
const parentButtonClass =
  'data-panel-open:data-active:bg-transparent data-panel-open:data-active:hover:bg-sidebar-accent ' +
  'group-data-[collapsible=icon]:data-panel-open:data-active:bg-sidebar-active'

type AppSidebarProps = {
  user: string
  // Links and groups can be mixed; loose links render in an unlabelled section
  links: (SidebarLink | SidebarLinkGroup)[]
}

type RenderGroup = { group?: string; items: SidebarLink[] }

// Consecutive loose links share one unlabelled section; each group keeps its label
function toGroups(links: (SidebarLink | SidebarLinkGroup)[]): RenderGroup[] {
  const groups: RenderGroup[] = []

  for (const entry of links) {
    if ('items' in entry) {
      groups.push(entry)
      continue
    }

    const last = groups.at(-1)
    if (last && last.group === undefined) {
      last.items.push(entry)
    } else {
      groups.push({ items: [entry] })
    }
  }

  return groups
}

export function AppSidebar({ user, links }: AppSidebarProps) {
  const matchRoute = useMatchRoute()
  const { logout, isLoggingOut } = useLogoutUser()
  const groups = toGroups(links)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                D
              </div>
              <span className="font-semibold">Dashboard Starter</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {groups.map(({ group, items }, index) => (
          <SidebarGroup key={group ?? index}>
            {group && <SidebarGroupLabel>{group}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) =>
                  'subMenus' in item ? (
                    <SidebarSubMenuItem key={item.title} item={item} />
                  ) : (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        tooltip={item.title}
                        className={menuButtonClass}
                        isActive={!!matchRoute({ ...item.link, fuzzy: true })}
                        render={<Link {...item.link} />}
                      >
                        {item.icon}
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Logout"
              className={menuButtonClass}
              disabled={isLoggingOut}
              onClick={() => logout()}
            >
              <LogOut />
              <span className="truncate">
                {isLoggingOut ? 'Logging out…' : user}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

function SidebarSubMenuItem({ item }: { item: SidebarSubMenu }) {
  const matchRoute = useMatchRoute()
  const { state, isMobile, setOpen: setSidebarOpen } = useSidebar()

  const isChildActive = (link: LinkOptions) =>
    !!matchRoute({ ...link, fuzzy: true })
  const hasActiveChild = item.subMenus.some((sub) => isChildActive(sub.link))

  const [open, setOpen] = useState(hasActiveChild)

  // Collapsed to icons the submenu is hidden, so expand the sidebar and open it
  const handleOpenChange = (nextOpen: boolean) => {
    if (state === 'collapsed' && !isMobile) {
      setSidebarOpen(true)
      setOpen(true)
      return
    }
    setOpen(nextOpen)
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={handleOpenChange}
      className="group/collapsible"
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton
            tooltip={item.title}
            isActive={hasActiveChild}
            className={cn(menuButtonClass, parentButtonClass)}
          />
        }
      >
        {item.icon}
        <span className="truncate">{item.title}</span>
        <ChevronRight className="ml-auto fill-none! transition-transform duration-200 group-data-open/collapsible:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub className="mr-0 ml-5 translate-x-0 gap-0.5 py-1 pr-0 pl-3">
          {item.subMenus.map((sub) => (
            <SidebarMenuSubItem key={sub.title}>
              <SidebarMenuSubButton
                className="h-8 rounded-lg px-2.5 data-[size=md]:text-[13px]"
                isActive={isChildActive(sub.link)}
                render={<Link {...sub.link} />}
              >
                {sub.icon}
                <span>{sub.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}
