"use client";

import { BookOpen, Users, BookMarked, DollarSign, LogOut } from "lucide-react";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut, useSession } from "next-auth/react";

// Library Management menu items
const navItems = [
  {
    title: "Books",
    url: "/dashboard/books",
    icon: BookOpen,
  },
  {
    title: "Members",
    url: "/dashboard/members",
    icon: Users,
  },
  {
    title: "Transactions",
    url: "/dashboard/transactions",
    icon: BookMarked,
  },
  {
    title: "Fines",
    url: "/dashboard/fines",
    icon: DollarSign,
  },
];

export function AppSidebar() {
  const { data: session } = useSession();

  if (!session) {
    return null; // Don't render sidebar if not authenticated
  }

  return (
    <Sidebar
      variant="inset"
      collapsible="offcanvas"
      className="backdrop-blur-xl "
    >
      <SidebarHeader className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard/books" className="flex items-center gap-2">
                <span className="text-2xl font-semibold text-gray-800 dark:text-gray-200">
                  Library System
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Library Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center justify-between">
          <ThemeToggle />
          <SidebarMenuButton
            asChild
            className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <button
              onClick={() =>
                signOut({
                  callbackUrl: "/login",
                })
              }
              className="flex items-center gap-2 w-full text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
