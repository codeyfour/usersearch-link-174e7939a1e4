"use client"

import { useState } from "react"
import { Globe, Search, Loader2, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface DnsRecord {
  name: string
  type: number
  TTL: number
  data: string
}

interface DnsResult {
  Status: number
  Answer?: DnsRecord[]
  Authority?: DnsRecord[]
}

const RECORD_TYPES = [
  { label: "A", value: "A" },
  { label: "AAAA", value: "AAAA" },
  { label: "CNAME", value: "CNAME" },
  { label: "MX", value: "MX" },
  { label: "TXT", value: "TXT" },
  { label: "NS", value: "NS" },
  { label: "SOA", value: "SOA" },
  { label: "SRV", value: "SRV" },
]

const DNS_TYPE_MAP: Record<number, string> = {
  1: "A", 2: "NS", 5: "CNAME", 6: "SOA",
  15: "MX", 16: "TXT", 28: "AAAA", 33: "SRV",
}

const STATUS_MAP: Record<number, string> = {
  0: "NOERROR", 1: "FORMERR", 2: "SERVFAIL",
  3: "NXDOMAIN", 4: "NOTIMP", 5: "REFUSED",
}

export default function DnsPage() {
  const [domain, setDomain] = useState("")
  const [recordType, setRecordType] = useState("A")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DnsResult | null>(null)
  const [error, setError] = useState("")
  const [queryTime, setQueryTime] = useState(0)

  const handleQuery = async () => {
    const d = domain.trim()
    if (!d) { setError("Please enter a domain name"); return }

    setLoading(true)
    setError("")
    setResult(null)
    const t0 = performance.now()

    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(d)}&type=${recordType}`,
        { headers: { Accept: "application/dns-json" } }
      )
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: DnsResult = await res.json()
      setQueryTime(Math.round(performance.now() - t0))
      setResult(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Query failed")
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleQuery()
  }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Globe className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">DNS Lookup</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Query DNS records for any domain using Google Public DNS
      </p>

      {/* Query Form */}
      <Card className="mb-6">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label htmlFor="dns-domain" className="text-sm font-medium mb-2 block">
                Domain Name
              </Label>
              <Input
                id="dns-domain"
                className="h-11 text-base"
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                onKeyDown={handleKey}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Record Type</Label>
              <div className="flex flex-wrap gap-1.5">
                {RECORD_TYPES.map((rt) => (
                  <Button
                    key={rt.value}
                    variant={recordType === rt.value ? "default" : "outline"}
                    size="sm"
                    className="text-xs h-7 px-2"
                    onClick={() => setRecordType(rt.value)}
                  >
                    {rt.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <Button onClick={handleQuery} disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Search className="w-4 h-4 mr-2" />
            )}
            Query DNS
          </Button>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <Card className="mb-6 border-red-500/30">
          <CardContent className="p-4 flex items-center gap-2 text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-sm">{error}</span>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span>Domain: <span className="font-mono text-foreground">{domain.trim()}</span></span>
            <span>Type: <span className="font-mono text-foreground">{recordType}</span></span>
            <span>
              Status:{" "}
              <span className={`font-mono font-semibold ${result.Status === 0 ? "text-emerald-400" : "text-amber-400"}`}>
                {STATUS_MAP[result.Status] || result.Status}
              </span>
            </span>
            <span>Time: <span className="font-mono text-foreground">{queryTime}ms</span></span>
          </div>

          {result.Answer && result.Answer.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Answer Records
                  <span className="ml-2 text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {result.Answer.length}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b border-border bg-muted/30">
                        <th className="py-2.5 px-4 font-medium">Name</th>
                        <th className="py-2.5 px-4 font-medium w-20">Type</th>
                        <th className="py-2.5 px-4 font-medium w-20">TTL</th>
                        <th className="py-2.5 px-4 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.Answer.map((rec, i) => (
                        <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="py-2.5 px-4 font-mono text-xs truncate max-w-[200px]">{rec.name}</td>
                          <td className="py-2.5 px-4">
                            <span className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                              {DNS_TYPE_MAP[rec.type] || rec.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-xs text-muted-foreground tabular-nums">{rec.TTL}s</td>
                          <td className="py-2.5 px-4 font-mono text-xs break-all">{rec.data}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            result.Status === 0 && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground text-sm">
                  No {recordType} records found for this domain
                </CardContent>
              </Card>
            )
          )}

          {result.Authority && result.Authority.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Authority Records</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b border-border bg-muted/30">
                        <th className="py-2 px-4 font-medium">Name</th>
                        <th className="py-2 px-4 font-medium w-20">Type</th>
                        <th className="py-2 px-4 font-medium w-20">TTL</th>
                        <th className="py-2 px-4 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.Authority.map((rec, i) => (
                        <tr key={i} className="border-b border-border/50 last:border-0">
                          <td className="py-2 px-4 font-mono text-xs">{rec.name}</td>
                          <td className="py-2 px-4 font-mono text-xs text-muted-foreground">{DNS_TYPE_MAP[rec.type] || rec.type}</td>
                          <td className="py-2 px-4 font-mono text-xs text-muted-foreground tabular-nums">{rec.TTL}s</td>
                          <td className="py-2 px-4 font-mono text-xs text-muted-foreground break-all">{rec.data}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!result && !error && !loading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Enter a domain and click Query DNS to see results</p>
        </div>
      )}
    </div>
  )
}
