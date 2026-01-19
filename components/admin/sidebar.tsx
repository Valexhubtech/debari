"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Settings, 
  Calendar, 
  Users, 
  UserCheck,
  Home,
  LogOut,
  Sparkles,
  Package,
  PenTool,
  Globe,
  TestTube
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Site Settings",
    href: "/admin/site-settings",
    icon: Settings,
  },
  {
    title: "Blog",
    href: "/admin/blog",
    icon: PenTool,
  },
  {
    title: "Services",
    href: "/admin/services",
    icon: Sparkles,
  },
  {
    title: "Bookings",
    href: "/admin/bookings",
    icon: Calendar,
    badge: 5, // Example notification count
  },
  {
    title: "Staff",
    href: "/admin/staff",
    icon: UserCheck,
  },
  {
    title: "Clients",
    href: "/admin/clients",
    icon: Users,
  },
  {
    title: "Inventory",
    href: "/admin/inventory",
    icon: Package,
    badge: 3, // Example low stock items
  },
  {
    title: "Test Sanity",
    href: "/admin/test-sanity", 
    icon: TestTube,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-64 flex-col bg-white border-r">
      {/* Header */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/admin" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">DS</span>
          </div>
          <span className="text-xl font-bold text-gray-900">Debari Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start h-10",
                  isActive && "bg-blue-50 text-blue-700 hover:bg-blue-100"
                )}
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.title}
                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="ml-auto h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {item.badge}
                  </Badge>
                )}
              </Button>
            </Link>
          )
        })}
      </nav>

      <Separator />

      {/* Bottom Actions */}
      <div className="p-3 space-y-1">
        <Link href="/">
          <Button variant="ghost" className="w-full justify-start">
            <Home className="mr-3 h-4 w-4" />
            View Website
          </Button>
        </Link>
        <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50">
          <LogOut className="mr-3 h-4 w-4" />
          Logout
        </Button>
      </div>

      {/* User Info */}
      <div className="border-t p-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600">AD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Admin User</p>
            <p className="text-xs text-gray-500 truncate">admin@debarispa.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}