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
  Wrench,
  ArrowRight,
  Terminal,
  FileText,
  Search,
  Fingerprint,
  Shield,
  Bug,
  Wifi,
  Braces,
} from "lucide-react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"

const tools = [
  { href: "/subnetting", label: "Subnetting", icon: Network, desc: "IP/CIDR subnet calculator" },
  { href: "/base-converter", label: "Base Converter", icon: Binary, desc: "Decimal, hex, octal, binary" },
  { href: "/ports", label: "Port Reference", icon: Plug, desc: "Well-known ports database" },
  { href: "/chmod", label: "Chmod Calculator", icon: ShieldCheck, desc: "Unix permissions calculator" },
  { href: "/osi-model", label: "OSI Model", icon: Layers, desc: "Interactive OSI explorer" },
  { href: "/regex", label: "Regex Tester", icon: Code2, desc: "Test regular expressions" },
  { href: "/cron", label: "Cron Builder", icon: Clock, desc: "Visual cron expression builder" },
  { href: "/hash", label: "Encoder / Decoder", icon: Code, desc: "Base64, URL, Hex, ROT13 + hashes" },
  { href: "/dns", label: "DNS Lookup", icon: Globe, desc: "DNS record query tool" },
  { href: "/password", label: "Password Checker", icon: KeyRound, desc: "Password strength analyzer" },
  { href: "/reverse-shell", label: "Payload Builder", icon: Terminal, desc: "Remote connection payloads" },
  { href: "/wordlist", label: "Wordlist Generator", icon: FileText, desc: "Custom wordlists with mutations" },
  { href: "/osint", label: "OSINT Directory", icon: Search, desc: "90+ OSINT tools in 16 categories" },
  { href: "/hash-id", label: "Hash Identifier", icon: Fingerprint, desc: "Identify hash types + crack cmds" },
  { href: "/cve", label: "CVE Lookup", icon: Bug, desc: "CVSS scores & public exploits" },
  { href: "/mac-lookup", label: "MAC Vendor", icon: Wifi, desc: "OUI lookup for device manufacturer" },
  { href: "/json-yaml", label: "JSON / YAML", icon: Braces, desc: "Format & convert JSON ↔ YAML" },
]

export default function HomePage() {
  return (
    <div className="flex-1 p-6 lg:p-10 grid-bg relative overflow-hidden">
      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-48 -right-48 w-[500px] h-[500px] bg-primary/3 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />

      {/* Hero */}
      <div className="mb-12 animate-fade-in relative">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center glow-green animate-float">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-glow">
              Pentester Swiss Knife
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" />
              <span className="text-xs font-mono text-primary/70 uppercase tracking-widest">
                System Online — {tools.length} Tools Active
              </span>
            </div>
          </div>
        </div>
        <p className="text-muted-foreground max-w-2xl ml-16 text-sm leading-relaxed">
          Your all-in-one offensive &amp; defensive toolkit. Calculate subnets, generate hashes,
          build payloads, crack passwords — all from your browser, all client-side.
        </p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {tools.map((tool, i) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={`group opacity-0 animate-slide-up stagger-${i + 1}`}
            >
              <Card className="h-full card-hover-glow bg-card/80 backdrop-blur-sm border-border/60">
                <CardContent className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 rounded-lg bg-primary/8 border border-primary/10 flex items-center justify-center group-hover:bg-primary/15 group-hover:border-primary/25 transition-all duration-300">
                      <Icon className="w-4 h-4 text-primary/80 group-hover:text-primary transition-colors" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-primary -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors duration-300">
                      {tool.label}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                  {/* Bottom accent line */}
                  <div className="h-px w-0 group-hover:w-full bg-gradient-to-r from-primary/50 to-transparent transition-all duration-500 mt-auto" />
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Footer status */}
      <div className="mt-12 flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: "0.8s" }}>
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-r from-transparent to-border" />
        <span className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest">
          v0.1.0 • All tools run client-side • No data leaves your browser
        </span>
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-l from-transparent to-border" />
      </div>
    </div>
  )
}
