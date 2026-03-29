"use client"

import { useState, useCallback } from "react"
import { Bug, Search, Loader2, AlertCircle, ExternalLink, Copy, Check, ShieldAlert } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface CveResult {
  id: string
  summary: string
  cvss: number | null
  cvss3: number | null
  Published: string
  Modified: string
  references: string[]
  vulnerable_product: string[]
}

function getSeverity(score: number | null): { label: string; color: string; bg: string } {
  if (score === null) return { label: "N/A", color: "text-zinc-400", bg: "bg-zinc-500/15" }
  if (score >= 9.0) return { label: "Critical", color: "text-red-400", bg: "bg-red-500/15" }
  if (score >= 7.0) return { label: "High", color: "text-orange-400", bg: "bg-orange-500/15" }
  if (score >= 4.0) return { label: "Medium", color: "text-amber-400", bg: "bg-amber-500/15" }
  return { label: "Low", color: "text-emerald-400", bg: "bg-emerald-500/15" }
}

function CopyBtn({ text }: { text: string }) {
  const [c, setC] = useState(false)
  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text); setC(true); setTimeout(() => setC(false), 1500)
  }, [text])
  return (
    <button onClick={copy} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-primary transition-colors cursor-pointer" title="Copy">
      {c ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  )
}

export default function CvePage() {
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CveResult | null>(null)
  const [error, setError] = useState("")

  const handleSearch = async () => {
    const q = query.trim().toUpperCase()
    if (!q) { setError("Enter a CVE ID"); return }
    if (!/^CVE-\d{4}-\d{4,}$/.test(q)) { setError("Invalid format. Use CVE-YYYY-NNNNN"); return }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      const res = await fetch(`/api/cve?id=${q}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `HTTP ${res.status}`)
      }
      const data = await res.json()
      if (!data || !data.id) throw new Error("CVE not found")
      setResult(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Query failed")
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") handleSearch() }
  const score = result?.cvss3 ?? result?.cvss ?? null
  const severity = getSeverity(score)

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
          <Bug className="w-5 h-5 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">CVE Quick Lookup</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Search CVE details, CVSS scores, and public references using CIRCL CVE API
      </p>

      <Card className="mb-6">
        <CardContent className="p-5">
          <Label className="text-sm font-medium mb-2 block">CVE Identifier</Label>
          <div className="flex gap-3">
            <Input className="font-mono h-11 text-base flex-1" placeholder="CVE-2021-44228" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleKey} />
            <Button onClick={handleSearch} disabled={loading} className="h-11 px-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="mb-6 border-red-500/30">
          <CardContent className="p-4 flex items-center gap-2 text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" /> <span className="text-sm">{error}</span>
          </CardContent>
        </Card>
      )}

      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Header */}
          <Card className="glow-green-strong">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-lg font-bold font-mono text-primary">{result.id}</h2>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>Published: <span className="text-foreground">{result.Published?.split("T")[0]}</span></span>
                    <span>Modified: <span className="text-foreground">{result.Modified?.split("T")[0]}</span></span>
                  </div>
                </div>
                <CopyBtn text={result.id} />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>
            </CardContent>
          </Card>

          {/* Score */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">CVSS Score</p>
                <p className={`text-4xl font-bold font-mono ${severity.color}`}>{score !== null ? score.toFixed(1) : "N/A"}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 text-center">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Severity</p>
                <span className={`text-lg font-bold px-4 py-1 rounded-full ${severity.bg} ${severity.color}`}>{severity.label}</span>
              </CardContent>
            </Card>
          </div>

          {/* References */}
          {result.references && result.references.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-muted-foreground" />
                  References & Exploits
                  <span className="text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full">{result.references.length}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 max-h-[300px] overflow-y-auto">
                {result.references.map((ref, i) => {
                  const isExploit = /exploit|github.*poc|packetstorm|rapid7/i.test(ref)
                  return (
                    <a key={i} href={ref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors group py-1">
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate font-mono">{ref}</span>
                      {isExploit && <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 uppercase shrink-0">Exploit</span>}
                    </a>
                  )
                })}
              </CardContent>
            </Card>
          )}

          {/* Vulnerable Products */}
          {result.vulnerable_product && result.vulnerable_product.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Affected Products ({result.vulnerable_product.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto">
                  {result.vulnerable_product.slice(0, 30).map((p, i) => (
                    <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{p.replace(/^cpe:[\d.]*:/,"")}</span>
                  ))}
                  {result.vulnerable_product.length > 30 && <span className="text-[10px] text-muted-foreground">+{result.vulnerable_product.length - 30} more</span>}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!result && !error && !loading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Enter a CVE ID (e.g. CVE-2021-44228) to look it up</p>
        </div>
      )}
    </div>
  )
}
