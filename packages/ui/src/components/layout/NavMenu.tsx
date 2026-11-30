'use client'

import { ChevronRight, ExternalLink } from 'lucide-react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@workspace/ui/components/collapsible'
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@workspace/ui/components/sidebar'
import { NavMenuItem } from './AppSidebar'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@workspace/ui/lib/utils'

export default function NavMenu({
  isRoot = true,
  items,
}: {
  isRoot?: boolean
  items: NavMenuItem[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup className={cn(isRoot ? 'p-2' : 'py-1')}>
      <SidebarMenu>
        {items.map((item) => {
          const hasChildren = (item.items?.length ?? 0) > 0
          const isActiveMenu = item.url === pathname

          if (hasChildren) {
            return (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={item.isActive} // 현재 활성화된 메뉴라면 자동으로 열어둠
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      tooltip={item.title}
                      className="cursor-pointer"
                    >
                      {item.icon && item.icon}
                      <span>{item.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items?.map((subItem) => (
                        <SidebarMenuSubItem
                          key={subItem.title}
                          className="w-full"
                        >
                          <SidebarMenuSubButton
                            asChild
                            isActive={subItem.url === pathname}
                            className="w-full data-[active=true]:text-primary"
                          >
                            <Link href={subItem.url}>
                              <span className="flex items-center gap-1">
                                {subItem.title}
                                {subItem.title === 'DEV' && (
                                  <ExternalLink className="size-4" />
                                )}
                              </span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            )
          }

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={isActiveMenu}
                tooltip={item.title}
                className="data-[active=true]:text-primary"
              >
                <a href={item.url}>
                  {item.icon && item.icon}
                  <span>{item.title}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
