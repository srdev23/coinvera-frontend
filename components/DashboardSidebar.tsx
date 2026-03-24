"use client"

import { useAuth } from "@/components/AuthProvider"
import { BarChart3, Key, Link2, LogOut, Package, Settings, Shield, User, Users, Webhook } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./ThemeToggle"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Separator } from "./ui/separator"

export function DashboardSidebar() {
  const { user, signOut } = useAuth()
  const pathname = usePathname()

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: BarChart3,
      description: "Overview & Analytics",
    },
    {
      name: "API Key",
      href: "/dashboard/api-key",
      icon: Key,
      description: "Manage API Access",
    },
    {
      name: "Endpoint",
      href: "/dashboard/endpoint",
      icon: Link2,
      description: "API Documentation",
    },
    {
      name: "Webhook",
      href: "/dashboard/webhook",
      icon: Webhook,
      description: "Set Webhook Data",
    },
    {
      name: "Plans",
      href: "/dashboard/plans",
      icon: Package,
      description: "Subscription Management",
    },
    {
      name: "Referrals",
      href: "/dashboard/referrals",
      icon: Users,
      description: "Earn Commissions",
    },
    {
      name: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
      description: "Account Preferences",
    },
  ]

  if (user?.role === "admin") {
    navigation.push({
      name: "Admin",
      href: "/dashboard/admin",
      icon: Shield,
      description: "System Administration",
    })
  }

  return (
    <div className="flex h-full flex-col bg-card border-r border-border/40 shadow-sm">
      {/* Header */}
      <div className="flex h-16 items-center border-b border-border/40 px-6 bg-gradient-to-r from-primary/5 to-primary/10">
        <Link href="/dashboard" className="flex items-center gap-3 font-bold group">
          <img
            src="/logo.png"
            alt="Coinver Logo"
            className="h-8 w-8"
          />
          <div className="flex flex-col">
            <span className="text-xl font-bold text-foreground">Coinvera</span>
            <span className="text-xs text-muted-foreground font-normal">Payment Platform</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-auto p-4">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">Navigation</h3>
          <nav className="grid gap-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 hover:bg-accent/50 hover:shadow-sm",
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "bg-muted/50 text-muted-foreground group-hover:bg-accent group-hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-xs text-muted-foreground truncate">{item.description}</span>
                  </div>
                  {isActive && <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 p-3 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-200/50 dark:border-blue-800/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium text-foreground">System Status</span>
          </div>
          <p className="text-xs text-muted-foreground">All services operational</p>
        </div>
      </div>

      <Separator />

      {/* User Profile */}
      <div className="flex-shrink-0 p-3">
        <div className="flex items-center gap-2 p-2 rounded-lg bg-accent/30 border border-border/40">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-sm">
              <User className="h-5 w-5" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-sm font-semibold text-foreground truncate">{user?.name || "User"}</div>
              {user?.role === "admin" && (
                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                  Admin
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground truncate">{user?.email || "user@example.com"}</div>
          </div>
          {/* Action Buttons */}
          <div className="flex flex-col items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              {/* <span className="text-xs">Sign out</span> */}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-border/40">
          <p className="text-xs text-muted-foreground text-center"> © 2025 Coinvera Platform</p>
        </div>
      </div>
    </div>
  )
}
