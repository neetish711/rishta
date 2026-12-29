"use client";

import { useState } from "react";
import { Menu, X, Heart } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — always visible on md+, drawer on mobile */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 md:relative md:flex md:z-auto transition-transform duration-300 ease-in-out",
          mobileSidebarOpen ? "flex" : "hidden md:flex"
        )}
      >
        <DashboardSidebar onMobileClose={() => setMobileSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center h-14 px-4 border-b bg-card shrink-0 gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground -ml-2"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-brand-600 fill-brand-600" />
            <span className="font-display font-bold text-brand-700">Rishta</span>
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
