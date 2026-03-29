"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Network,
  Binary,
  Plug,
  ShieldCheck,
  Layers,
  Code2,
  Clock,
  Code,
  Globe,
  KeyRound,
  Shield,
  PanelLeftClose,
  PanelLeft,
  Terminal,
  FileText,
  Search,
  Fingerprint,
  Bug,
  Wifi,
  Braces,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { useState } from "react"

const tools = [
  { href: "/subnetting", label: "Subnetting", icon: Network },
  { href: "/base-converter", label: "Base Converter", icon: Binary },
  { href: "/ports", label: "Port Reference", icon: Plug },
  { href: "/chmod", label: "Chmod Calculator", icon: ShieldCheck },
  { href: "/osi-model", label: "OSI Model", icon: Layers },
  { href: "/regex", label: "Regex Tester", icon: Code2 },
  { href: "/cron", label: "Cron Builder", icon: Clock },
  { href: "/hash", label: "Encoder / Decoder", icon: Code },
  { href: "/dns", label: "DNS Lookup", icon: Globe },
  { href: "/password", label: "Password Checker", icon: KeyRound },
  { href: "/reverse-shell", label: "Payload Builder", icon: Terminal },
  { href: "/wordlist", label: "Wordlist Generator", icon: FileText },
  { href: "/osint", label: "OSINT Directory", icon: Search },
  { href: "/hash-id", label: "Hash Identifier", icon: Fingerprint },
  { href: "/cve", label: "CVE Lookup", icon: Bug },
  { href: "/mac-lookup", label: "MAC Vendor", icon: Wifi },
  { href: "/json-yaml", label: "JSON / YAML", icon: Braces },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out",
          collapsed ? "w-[56px]" : "w-[240px]"
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 px-3 h-14 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group" title="Home">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0 glow-green group-hover:bg-primary/15 transition-colors">
              <Shield className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="flex flex-col overflow-hidden animate-slide-right">
                <span className="text-sm font-bold tracking-tight text-sidebar-foreground truncate text-glow-subtle group-hover:text-primary transition-colors">
                  Pentester
                </span>
                <span className="text-[9px] font-mono text-primary/50 tracking-widest uppercase">
                  Swiss Knife
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "ml-auto p-1.5 rounded-md hover:bg-sidebar-accent text-muted-foreground hover:text-primary transition-all duration-200 cursor-pointer",
              collapsed && "ml-0"
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeft className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        </div>

        <Separator className="bg-sidebar-border" />

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5">
          {!collapsed && (
            <span className="px-2.5 text-[9px] font-mono font-semibold uppercase tracking-widest text-primary/40 mb-2 block">
              ~/tools
            </span>
          )}
          {tools.map((tool) => {
            const isActive = pathname === tool.href
            const Icon = tool.icon
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={cn(
                  "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all duration-200",
                  collapsed && "justify-center px-0",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/15 glow-green"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
                )}
                title={collapsed ? tool.label : undefined}
              >
                <Icon
                  className={cn(
                    "w-3.5 h-3.5 shrink-0 transition-all duration-200",
                    isActive ? "text-primary drop-shadow-[0_0_6px_rgba(0,255,136,0.5)]" : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                  )}
                />
                {!collapsed && (
                  <span className="truncate">{tool.label}</span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <Separator className="bg-sidebar-border" />
        <div className="px-3 py-2.5 shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-glow-pulse" />
              <p className="text-[9px] font-mono text-muted-foreground/50">
                v0.1.0 • client-side
              </p>
            </div>
          )}
          {collapsed && (
            <div className="flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-glow-pulse" />
            </div>
          )}
        </div>
      </aside>

      {/* Spacer */}
      <div
        className={cn(
          "shrink-0 transition-all duration-300 ease-in-out",
          collapsed ? "w-[56px]" : "w-[240px]"
        )}
      />
    </>
  )
}
