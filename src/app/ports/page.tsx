"use client"

import { useState, useMemo } from "react"
import { Plug, Search, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// ─── Ports Database ───

interface PortEntry {
  port: number
  protocol: string
  service: string
  description: string
  category: string
}

const PORTS: PortEntry[] = [
  // System / Well-Known
  { port: 20, protocol: "TCP", service: "FTP Data", description: "File Transfer Protocol — data transfer", category: "File Transfer" },
  { port: 21, protocol: "TCP", service: "FTP Control", description: "File Transfer Protocol — command/control", category: "File Transfer" },
  { port: 22, protocol: "TCP", service: "SSH", description: "Secure Shell — encrypted remote login", category: "Remote Access" },
  { port: 23, protocol: "TCP", service: "Telnet", description: "Unencrypted remote login (insecure)", category: "Remote Access" },
  { port: 25, protocol: "TCP", service: "SMTP", description: "Simple Mail Transfer Protocol — email sending", category: "Email" },
  { port: 53, protocol: "TCP/UDP", service: "DNS", description: "Domain Name System — name resolution", category: "Network" },
  { port: 67, protocol: "UDP", service: "DHCP Server", description: "Dynamic Host Configuration Protocol — server", category: "Network" },
  { port: 68, protocol: "UDP", service: "DHCP Client", description: "Dynamic Host Configuration Protocol — client", category: "Network" },
  { port: 69, protocol: "UDP", service: "TFTP", description: "Trivial File Transfer Protocol", category: "File Transfer" },
  { port: 80, protocol: "TCP", service: "HTTP", description: "HyperText Transfer Protocol — web traffic", category: "Web" },
  { port: 88, protocol: "TCP/UDP", service: "Kerberos", description: "Kerberos authentication system", category: "Authentication" },
  { port: 110, protocol: "TCP", service: "POP3", description: "Post Office Protocol v3 — email retrieval", category: "Email" },
  { port: 119, protocol: "TCP", service: "NNTP", description: "Network News Transfer Protocol", category: "Other" },
  { port: 123, protocol: "UDP", service: "NTP", description: "Network Time Protocol — clock synchronization", category: "Network" },
  { port: 135, protocol: "TCP", service: "MS RPC", description: "Microsoft Remote Procedure Call", category: "Windows" },
  { port: 137, protocol: "UDP", service: "NetBIOS Name", description: "NetBIOS Name Service", category: "Windows" },
  { port: 138, protocol: "UDP", service: "NetBIOS Datagram", description: "NetBIOS Datagram Service", category: "Windows" },
  { port: 139, protocol: "TCP", service: "NetBIOS Session", description: "NetBIOS Session Service — file sharing", category: "Windows" },
  { port: 143, protocol: "TCP", service: "IMAP", description: "Internet Message Access Protocol — email", category: "Email" },
  { port: 161, protocol: "UDP", service: "SNMP", description: "Simple Network Management Protocol", category: "Network" },
  { port: 162, protocol: "UDP", service: "SNMP Trap", description: "SNMP Trap notifications", category: "Network" },
  { port: 389, protocol: "TCP/UDP", service: "LDAP", description: "Lightweight Directory Access Protocol", category: "Authentication" },
  { port: 443, protocol: "TCP", service: "HTTPS", description: "HTTP over TLS/SSL — secure web traffic", category: "Web" },
  { port: 445, protocol: "TCP", service: "SMB", description: "Server Message Block — Windows file sharing", category: "Windows" },
  { port: 465, protocol: "TCP", service: "SMTPS", description: "SMTP over SSL (deprecated, use 587)", category: "Email" },
  { port: 500, protocol: "UDP", service: "IKE", description: "Internet Key Exchange for IPSec VPN", category: "VPN" },
  { port: 514, protocol: "UDP", service: "Syslog", description: "System logging protocol", category: "Network" },
  { port: 587, protocol: "TCP", service: "SMTP Submission", description: "Email message submission (STARTTLS)", category: "Email" },
  { port: 636, protocol: "TCP", service: "LDAPS", description: "LDAP over SSL/TLS", category: "Authentication" },
  { port: 993, protocol: "TCP", service: "IMAPS", description: "IMAP over SSL/TLS", category: "Email" },
  { port: 995, protocol: "TCP", service: "POP3S", description: "POP3 over SSL/TLS", category: "Email" },
  { port: 1080, protocol: "TCP", service: "SOCKS", description: "SOCKS proxy protocol", category: "Proxy" },
  { port: 1194, protocol: "TCP/UDP", service: "OpenVPN", description: "OpenVPN tunnel", category: "VPN" },
  { port: 1433, protocol: "TCP", service: "MS SQL", description: "Microsoft SQL Server database", category: "Database" },
  { port: 1434, protocol: "UDP", service: "MS SQL Browser", description: "Microsoft SQL Server Browser", category: "Database" },
  { port: 1521, protocol: "TCP", service: "Oracle DB", description: "Oracle Database listener", category: "Database" },
  { port: 1723, protocol: "TCP", service: "PPTP", description: "Point-to-Point Tunneling Protocol VPN", category: "VPN" },
  { port: 2049, protocol: "TCP/UDP", service: "NFS", description: "Network File System", category: "File Transfer" },
  { port: 3306, protocol: "TCP", service: "MySQL", description: "MySQL / MariaDB database", category: "Database" },
  { port: 3389, protocol: "TCP", service: "RDP", description: "Remote Desktop Protocol", category: "Remote Access" },
  { port: 5432, protocol: "TCP", service: "PostgreSQL", description: "PostgreSQL database", category: "Database" },
  { port: 5900, protocol: "TCP", service: "VNC", description: "Virtual Network Computing remote desktop", category: "Remote Access" },
  { port: 5985, protocol: "TCP", service: "WinRM HTTP", description: "Windows Remote Management (HTTP)", category: "Windows" },
  { port: 5986, protocol: "TCP", service: "WinRM HTTPS", description: "Windows Remote Management (HTTPS)", category: "Windows" },
  { port: 6379, protocol: "TCP", service: "Redis", description: "Redis in-memory data store", category: "Database" },
  { port: 8080, protocol: "TCP", service: "HTTP Alt", description: "Alternative HTTP — web proxy/dev servers", category: "Web" },
  { port: 8443, protocol: "TCP", service: "HTTPS Alt", description: "Alternative HTTPS", category: "Web" },
  { port: 9090, protocol: "TCP", service: "Prometheus", description: "Prometheus monitoring", category: "Monitoring" },
  { port: 9200, protocol: "TCP", service: "Elasticsearch", description: "Elasticsearch REST API", category: "Database" },
  { port: 27017, protocol: "TCP", service: "MongoDB", description: "MongoDB NoSQL database", category: "Database" },
  { port: 51820, protocol: "UDP", service: "WireGuard", description: "WireGuard VPN tunnel", category: "VPN" },
]

const CATEGORIES = [...new Set(PORTS.map((p) => p.category))].sort()

const CATEGORY_COLORS: Record<string, string> = {
  "Web": "bg-blue-500/15 text-blue-400",
  "Network": "bg-cyan-500/15 text-cyan-400",
  "Email": "bg-amber-500/15 text-amber-400",
  "Database": "bg-emerald-500/15 text-emerald-400",
  "Remote Access": "bg-purple-500/15 text-purple-400",
  "File Transfer": "bg-orange-500/15 text-orange-400",
  "Authentication": "bg-rose-500/15 text-rose-400",
  "Windows": "bg-sky-500/15 text-sky-400",
  "VPN": "bg-indigo-500/15 text-indigo-400",
  "Monitoring": "bg-yellow-500/15 text-yellow-400",
  "Proxy": "bg-pink-500/15 text-pink-400",
  "Other": "bg-zinc-500/15 text-zinc-400",
}

export default function PortsPage() {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return PORTS.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false
      if (!q) return true
      return (
        String(p.port).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.protocol.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    })
  }, [search, activeCategory])

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Plug className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Port Reference</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Quick reference for well-known TCP/UDP ports and services
      </p>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="p-5 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-10 h-11 text-sm"
              placeholder="Search by port number, service name, or protocol…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <Button
              variant={activeCategory === null ? "default" : "outline"}
              size="sm"
              className="text-xs h-7"
              onClick={() => setActiveCategory(null)}
            >
              All ({PORTS.length})
            </Button>
            {CATEGORIES.map((cat) => {
              const count = PORTS.filter((p) => p.category === cat).length
              return (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? "default" : "outline"}
                  size="sm"
                  className="text-xs h-7"
                  onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                >
                  {cat} ({count})
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-muted-foreground">
          {filtered.length} port{filtered.length !== 1 ? "s" : ""} found
        </p>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b border-border bg-muted/30">
                  <th className="py-3 px-4 font-medium w-20">Port</th>
                  <th className="py-3 px-4 font-medium w-24">Protocol</th>
                  <th className="py-3 px-4 font-medium w-40">Service</th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium w-32">Category</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr
                    key={`${entry.port}-${entry.protocol}`}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono font-bold text-primary tabular-nums">
                      {entry.port}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {entry.protocol}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-medium">{entry.service}</td>
                    <td className="py-2.5 px-4 text-muted-foreground">{entry.description}</td>
                    <td className="py-2.5 px-4">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${CATEGORY_COLORS[entry.category] || CATEGORY_COLORS["Other"]}`}>
                        {entry.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No ports match your search
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
