"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Heart, LayoutDashboard, User, Users, Search, MessageSquare,
  Bell, Settings, LogOut, Award, Layers, Shield,
  ChevronLeft, ChevronRight, Menu
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/matches", label: "Matches", icon: Search },
  { href: "/dashboard/introductions", label: "Introductions", icon: Heart },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
];

const matchmakerItems = [
  { href: "/dashboard/matchmaker", label: "Matchmaker Hub", icon: Award },
  { href: "/dashboard/matchmaker/clients", label: "Clients", icon: Users },
  { href: "/dashboard/matchmaker/collaboration", label: "Collaboration", icon: Layers },
];

const adminItems = [
  { href: "/dashboard/admin", label: "Administration", icon: Shield },
];

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  const isMatchmaker = session?.user.roles.includes("MATCHMAKER");
  const isAdmin = session?.user.roles.includes("PLATFORM_ADMIN");

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center h-16 px-4 border-b", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-brand-600 fill-brand-600 shrink-0" />
            <span className="font-display font-bold text-brand-700">Rishta</span>
          </Link>
        )}
        {collapsed && <Heart className="h-5 w-5 text-brand-600 fill-brand-600" />}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn("p-1 rounded hover:bg-muted text-muted-foreground", collapsed && "mx-auto")}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => (
          <SidebarLink key={item.href} {...item} collapsed={collapsed} active={pathname === item.href} />
        ))}

        {isMatchmaker && (
          <>
            <Separator className="my-3" />
            {!collapsed && <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Matchmaker</p>}
            {matchmakerItems.map((item) => (
              <SidebarLink key={item.href} {...item} collapsed={collapsed} active={pathname.startsWith(item.href)} />
            ))}
          </>
        )}

        {isAdmin && (
          <>
            <Separator className="my-3" />
            {!collapsed && <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</p>}
            {adminItems.map((item) => (
              <SidebarLink key={item.href} {...item} collapsed={collapsed} active={pathname.startsWith(item.href)} />
            ))}
          </>
        )}
      </nav>

      {/* User + settings */}
      <div className="border-t p-2 space-y-1">
        <SidebarLink href="/dashboard/settings" label="Settings" icon={Settings} collapsed={collapsed} active={pathname === "/dashboard/settings"} />
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
            collapsed && "justify-center"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && "Sign Out"}
        </button>
        {!collapsed && session && (
          <div className="flex items-center gap-2 px-3 py-2">
            <Avatar className="h-7 w-7">
              <AvatarImage src={session.user.image ?? ""} />
              <AvatarFallback className="bg-brand-100 text-brand-700 text-xs">
                {session.user.name?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{session.user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function SidebarLink({
  href, label, icon: Icon, collapsed, active,
}: {
  href: string; label: string; icon: React.ElementType; collapsed: boolean; active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
        active
          ? "bg-brand-50 text-brand-700 font-medium"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        collapsed && "justify-center"
      )}
      title={collapsed ? label : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && label}
    </Link>
  );
}
