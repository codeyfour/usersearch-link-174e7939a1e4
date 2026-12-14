"use client"

import { useState, useMemo } from "react"
import { SearchIcon, ExternalLink, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface OsintTool {
  name: string
  url: string
  desc: string
  cat: string
}

const CATEGORIES_META: Record<string, { color: string }> = {
  "Username": { color: "bg-blue-500/15 text-blue-400" },
  "Email": { color: "bg-amber-500/15 text-amber-400" },
  "Phone": { color: "bg-green-500/15 text-green-400" },
  "Domain / IP": { color: "bg-cyan-500/15 text-cyan-400" },
  "Social Media": { color: "bg-pink-500/15 text-pink-400" },
  "Search Engines": { color: "bg-purple-500/15 text-purple-400" },
  "Images": { color: "bg-rose-500/15 text-rose-400" },
  "Geolocation": { color: "bg-emerald-500/15 text-emerald-400" },
  "Documents / Leaks": { color: "bg-red-500/15 text-red-400" },
  "Web Analysis": { color: "bg-indigo-500/15 text-indigo-400" },
  "Threat Intel": { color: "bg-orange-500/15 text-orange-400" },
  "Wireless / IoT": { color: "bg-teal-500/15 text-teal-400" },
  "Dark Web": { color: "bg-violet-500/15 text-violet-400" },
  "People Search": { color: "bg-sky-500/15 text-sky-400" },
  "Crypto": { color: "bg-yellow-500/15 text-yellow-400" },
  "Frameworks": { color: "bg-zinc-500/15 text-zinc-400" },
}

const TOOLS: OsintTool[] = [
  // Username
  { name: "Sherlock", url: "https://github.com/sherlock-project/sherlock", desc: "Hunt usernames across 400+ social networks", cat: "Username" },
  { name: "Namechk", url: "https://namechk.com", desc: "Check username availability across platforms", cat: "Username" },
  { name: "UserSearch", url: "https://usersearch.com/", desc: "Username, email and phone research using public and integrated premium data. Some username searches need no account; full access requires an account and premium data is paid.", cat: "Username" },
  { name: "WhatsMyName", url: "https://whatsmyname.app", desc: "Username enumeration on 500+ websites", cat: "Username" },
  { name: "Maigret", url: "https://github.com/soxoj/maigret", desc: "Collect user account info by username", cat: "Username" },
  { name: "Instant Username", url: "https://instantusername.com", desc: "Real-time username availability checker", cat: "Username" },
  { name: "KnowEm", url: "https://knowem.com", desc: "Search 500+ social networks for usernames", cat: "Username" },

  // Email
  { name: "Hunter.io", url: "https://hunter.io", desc: "Find and verify email addresses", cat: "Email" },
  { name: "Have I Been Pwned", url: "https://haveibeenpwned.com", desc: "Check if email appeared in data breaches", cat: "Email" },
  { name: "EmailRep", url: "https://emailrep.io", desc: "Email address reputation and risk scoring", cat: "Email" },
  { name: "Holehe", url: "https://github.com/megadose/holehe", desc: "Check if email is used on various sites", cat: "Email" },
  { name: "Epieos", url: "https://epieos.com", desc: "Retrieve info linked to an email address", cat: "Email" },
  { name: "Skymem", url: "https://www.skymem.info", desc: "Find email addresses by domain", cat: "Email" },

  // Phone
  { name: "PhoneInfoga", url: "https://github.com/sundowndev/phoneinfoga", desc: "Phone number OSINT framework", cat: "Phone" },
  { name: "NumVerify", url: "https://numverify.com", desc: "Phone number validation and lookup API", cat: "Phone" },
  { name: "Sync.me", url: "https://sync.me", desc: "Reverse phone number lookup", cat: "Phone" },
  { name: "Truecaller", url: "https://www.truecaller.com", desc: "Caller ID and spam blocking", cat: "Phone" },
  { name: "Carrier Lookup", url: "https://freecarrierlookup.com", desc: "Identify phone carrier information", cat: "Phone" },

  // Domain / IP
  { name: "Shodan", url: "https://www.shodan.io", desc: "Search engine for internet-connected devices", cat: "Domain / IP" },
  { name: "Censys", url: "https://search.censys.io", desc: "Internet-wide scanning and host discovery", cat: "Domain / IP" },
  { name: "VirusTotal", url: "https://www.virustotal.com", desc: "Analyze URLs, domains, IPs and files", cat: "Domain / IP" },
  { name: "SecurityTrails", url: "https://securitytrails.com", desc: "DNS and domain intelligence", cat: "Domain / IP" },
  { name: "crt.sh", url: "https://crt.sh", desc: "Certificate Transparency log search", cat: "Domain / IP" },
  { name: "DNSdumpster", url: "https://dnsdumpster.com", desc: "DNS recon and research tool", cat: "Domain / IP" },
  { name: "Whois Lookup", url: "https://who.is", desc: "Domain WHOIS, DNS, hosting info", cat: "Domain / IP" },
  { name: "BGPView", url: "https://bgpview.io", desc: "BGP routing and ASN lookup", cat: "Domain / IP" },
  { name: "Netlas", url: "https://netlas.io", desc: "Internet intelligence and attack surface", cat: "Domain / IP" },
  { name: "GreyNoise", url: "https://www.greynoise.io", desc: "IP context and internet scan analysis", cat: "Domain / IP" },
  { name: "AbuseIPDB", url: "https://www.abuseipdb.com", desc: "IP address abuse reports database", cat: "Domain / IP" },
  { name: "IPinfo", url: "https://ipinfo.io", desc: "IP geolocation and ASN data", cat: "Domain / IP" },
  { name: "Subfinder", url: "https://github.com/projectdiscovery/subfinder", desc: "Fast subdomain discovery tool", cat: "Domain / IP" },

  // Social Media
  { name: "Social Searcher", url: "https://www.social-searcher.com", desc: "Free social media search engine", cat: "Social Media" },
  { name: "TweetDeck", url: "https://tweetdeck.twitter.com", desc: "Advanced Twitter search and monitoring", cat: "Social Media" },
  { name: "IntelX", url: "https://intelx.io", desc: "Intelligence search across multiple sources", cat: "Social Media" },
  { name: "Twint", url: "https://github.com/twintproject/twint", desc: "Twitter scraping without API", cat: "Social Media" },
  { name: "Instagram OSINT", url: "https://github.com/Datalux/Osintgram", desc: "Instagram intelligence gathering", cat: "Social Media" },

  // Search Engines
  { name: "Google Dorks", url: "https://www.exploit-db.com/google-hacking-database", desc: "Google Hacking Database (GHDB)", cat: "Search Engines" },
  { name: "Yandex Images", url: "https://yandex.com/images", desc: "Reverse image search (often better than Google)", cat: "Search Engines" },
  { name: "DuckDuckGo", url: "https://duckduckgo.com", desc: "Privacy-focused search engine", cat: "Search Engines" },
  { name: "Searx", url: "https://searx.space", desc: "Privacy-respecting metasearch engine", cat: "Search Engines" },
  { name: "Wayback Machine", url: "https://web.archive.org", desc: "Internet Archive — cached web pages", cat: "Search Engines" },
  { name: "PublicWWW", url: "https://publicwww.com", desc: "Source code search engine", cat: "Search Engines" },

  // Images
  { name: "TinEye", url: "https://tineye.com", desc: "Reverse image search engine", cat: "Images" },
  { name: "Google Lens", url: "https://lens.google.com", desc: "Visual search by Google", cat: "Images" },
  { name: "FotoForensics", url: "https://fotoforensics.com", desc: "Image forensics / ELA analysis", cat: "Images" },
  { name: "ExifTool", url: "https://exiftool.org", desc: "Read/write metadata in image files", cat: "Images" },
  { name: "PimEyes", url: "https://pimeyes.com", desc: "Face recognition search engine", cat: "Images" },
  { name: "Jimpl", url: "https://jimpl.com", desc: "Online EXIF data viewer", cat: "Images" },

  // Geolocation
  { name: "Google Earth", url: "https://earth.google.com", desc: "Satellite imagery and 3D globe", cat: "Geolocation" },
  { name: "GeoGuessr", url: "https://www.geoguessr.com", desc: "Geolocation practice game", cat: "Geolocation" },
  { name: "Overpass Turbo", url: "https://overpass-turbo.eu", desc: "OpenStreetMap data mining", cat: "Geolocation" },
  { name: "Wigle", url: "https://wigle.net", desc: "Wireless network mapping database", cat: "Geolocation" },
  { name: "SunCalc", url: "https://www.suncalc.org", desc: "Sun position for geolocation analysis", cat: "Geolocation" },

  // Documents / Leaks
  { name: "Pastebin", url: "https://pastebin.com", desc: "Search public paste dumps", cat: "Documents / Leaks" },
  { name: "DeHashed", url: "https://dehashed.com", desc: "Leaked credentials search engine", cat: "Documents / Leaks" },
  { name: "LeakIX", url: "https://leakix.net", desc: "Exposed services and data leaks", cat: "Documents / Leaks" },
  { name: "Intelligence X", url: "https://intelx.io", desc: "Data leak and darknet search", cat: "Documents / Leaks" },
  { name: "Snusbase", url: "https://snusbase.com", desc: "Database breach search engine", cat: "Documents / Leaks" },

  // Web Analysis
  { name: "BuiltWith", url: "https://builtwith.com", desc: "Technology stack profiling", cat: "Web Analysis" },
  { name: "Wappalyzer", url: "https://www.wappalyzer.com", desc: "Identify web technologies", cat: "Web Analysis" },
  { name: "Netcraft", url: "https://www.netcraft.com", desc: "Internet research and anti-phishing", cat: "Web Analysis" },
  { name: "WhatWeb", url: "https://github.com/urbanadventurer/WhatWeb", desc: "Web scanner identifying technologies", cat: "Web Analysis" },
  { name: "URLScan", url: "https://urlscan.io", desc: "URL scanning and analysis service", cat: "Web Analysis" },

  // Threat Intel
  { name: "MITRE ATT&CK", url: "https://attack.mitre.org", desc: "Adversary tactics and techniques KB", cat: "Threat Intel" },
  { name: "AlienVault OTX", url: "https://otx.alienvault.com", desc: "Open threat exchange platform", cat: "Threat Intel" },
  { name: "Pulsedive", url: "https://pulsedive.com", desc: "Threat intelligence platform", cat: "Threat Intel" },
  { name: "ThreatCrowd", url: "https://www.threatcrowd.org", desc: "Threat search and pivoting", cat: "Threat Intel" },
  { name: "MalwareBazaar", url: "https://bazaar.abuse.ch", desc: "Malware sample sharing platform", cat: "Threat Intel" },

  // Wireless / IoT
  { name: "Shodan IoT", url: "https://www.shodan.io/explore/category/industrial-control-systems", desc: "Exposed ICS/IoT device search", cat: "Wireless / IoT" },
  { name: "Wigle WiFi", url: "https://wigle.net", desc: "Wireless network database and map", cat: "Wireless / IoT" },
  { name: "Insecam", url: "http://www.insecam.org", desc: "Directory of unsecured IP cameras", cat: "Wireless / IoT" },

  // Dark Web
  { name: "Ahmia", url: "https://ahmia.fi", desc: "Search engine for .onion sites", cat: "Dark Web" },
  { name: "DarkSearch", url: "https://darksearch.io", desc: "Dark web search engine API", cat: "Dark Web" },
  { name: "Onion.live", url: "https://onion.live", desc: "Monitor onion service uptime", cat: "Dark Web" },

  // People Search
  { name: "Pipl", url: "https://pipl.com", desc: "People search engine", cat: "People Search" },
  { name: "That's Them", url: "https://thatsthem.com", desc: "Free people search tool", cat: "People Search" },
  { name: "Spokeo", url: "https://www.spokeo.com", desc: "People search aggregator", cat: "People Search" },
  { name: "Whitepages", url: "https://www.whitepages.com", desc: "People and phone directory", cat: "People Search" },

  // Crypto
  { name: "Blockchain Explorer", url: "https://www.blockchain.com/explorer", desc: "Bitcoin blockchain explorer", cat: "Crypto" },
  { name: "Etherscan", url: "https://etherscan.io", desc: "Ethereum blockchain explorer", cat: "Crypto" },
  { name: "Wallet Explorer", url: "https://www.walletexplorer.com", desc: "Bitcoin wallet clustering", cat: "Crypto" },
  { name: "Breadcrumbs", url: "https://www.breadcrumbs.app", desc: "Crypto investigation tool", cat: "Crypto" },

  // Frameworks
  { name: "Maltego", url: "https://www.maltego.com", desc: "Interactive data mining and link analysis", cat: "Frameworks" },
  { name: "SpiderFoot", url: "https://www.spiderfoot.net", desc: "OSINT automation framework", cat: "Frameworks" },
  { name: "Recon-ng", url: "https://github.com/lanmaster53/recon-ng", desc: "Web recon framework", cat: "Frameworks" },
  { name: "theHarvester", url: "https://github.com/laramies/theHarvester", desc: "Email, subdomain & name harvesting", cat: "Frameworks" },
  { name: "OSINT Framework", url: "https://osintframework.com", desc: "Collection of OSINT tools organized by category", cat: "Frameworks" },
]

const ALL_CATS = [...new Set(TOOLS.map((t) => t.cat))]

export default function OsintPage() {
  const [search, setSearch] = useState("")
  const [activeCat, setActiveCat] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return TOOLS.filter((t) => {
      if (activeCat && t.cat !== activeCat) return false
      if (!q) return true
      return t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q)
    })
  }, [search, activeCat])

  const groupedByCat = useMemo(() => {
    const groups: Record<string, OsintTool[]> = {}
    for (const t of filtered) {
      if (!groups[t.cat]) groups[t.cat] = []
      groups[t.cat].push(t)
    }
    return groups
  }, [filtered])

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-6xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
          <SearchIcon className="w-5 h-5 text-cyan-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">OSINT Directory</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Interactive directory with {TOOLS.length}+ OSINT tools organized in {ALL_CATS.length} categories
      </p>

      {/* Search + Filters */}
      <Card className="mb-6">
        <CardContent className="p-5 space-y-4">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-10 h-11"
              placeholder="Search tools by name, description, or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <Button variant={!activeCat ? "default" : "outline"} size="sm" className="text-xs h-7" onClick={() => setActiveCat(null)}>
              All ({TOOLS.length})
            </Button>
            {ALL_CATS.map((cat) => {
              const count = TOOLS.filter((t) => t.cat === cat).length
              return (
                <Button key={cat} variant={activeCat === cat ? "default" : "outline"} size="sm" className="text-xs h-7" onClick={() => setActiveCat(activeCat === cat ? null : cat)}>
                  {cat} ({count})
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground mb-4">{filtered.length} tools found</p>

      {/* Grouped results */}
      <div className="space-y-8">
        {Object.entries(groupedByCat).map(([cat, tools]) => (
          <div key={cat}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${CATEGORIES_META[cat]?.color || "bg-zinc-500/15 text-zinc-400"}`}>
                {cat}
              </span>
              <span className="text-xs text-muted-foreground">{tools.length} tools</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tools.map((tool) => (
                <a key={tool.name + tool.cat} href={tool.url} target="_blank" rel="noopener noreferrer" className="group">
                  <Card className="h-full transition-all duration-150 hover:border-primary/40 hover:bg-card bg-card/60">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-1.5">
                        <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">{tool.name}</h3>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{tool.desc}</p>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center text-muted-foreground text-sm">No tools match your search</div>
      )}
    </div>
  )
}
