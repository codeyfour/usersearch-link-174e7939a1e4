"use client"

import { useState, useMemo } from "react"
import { Code2, AlertCircle, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"

interface Match {
  index: number
  length: number
  value: string
  groups: Record<string, string>
}

const PRESETS = [
  { label: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", flags: "g" },
  { label: "IPv4", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", flags: "g" },
  { label: "URL", pattern: "https?://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+", flags: "g" },
  { label: "Phone", pattern: "\\+?\\d{1,3}[\\s.-]?\\(?\\d{1,4}\\)?[\\s.-]?\\d{1,4}[\\s.-]?\\d{1,9}", flags: "g" },
  { label: "Hex Color", pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b", flags: "g" },
  { label: "MAC Address", pattern: "([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}", flags: "g" },
]

export default function RegexPage() {
  const [pattern, setPattern] = useState("")
  const [testString, setTestString] = useState("")
  const [flagGlobal, setFlagGlobal] = useState(true)
  const [flagCase, setFlagCase] = useState(false)
  const [flagMultiline, setFlagMultiline] = useState(false)
  const [flagDotAll, setFlagDotAll] = useState(false)

  const flags = `${flagGlobal ? "g" : ""}${flagCase ? "i" : ""}${flagMultiline ? "m" : ""}${flagDotAll ? "s" : ""}`

  const { matches, error, highlightedHtml } = useMemo(() => {
    if (!pattern || !testString) {
      return { matches: [] as Match[], error: "", highlightedHtml: "" }
    }

    let regex: RegExp
    try {
      regex = new RegExp(pattern, flags)
    } catch (e) {
      return {
        matches: [] as Match[],
        error: e instanceof Error ? e.message : "Invalid regex",
        highlightedHtml: "",
      }
    }

    const found: Match[] = []
    let match: RegExpExecArray | null

    // Guard against infinite loops with zero-length matches
    let safety = 0
    const maxIterations = 10000

    if (flagGlobal) {
      while ((match = regex.exec(testString)) !== null && safety++ < maxIterations) {
        found.push({
          index: match.index,
          length: match[0].length,
          value: match[0],
          groups: match.groups ? { ...match.groups } : {},
        })
        if (match[0].length === 0) regex.lastIndex++
      }
    } else {
      match = regex.exec(testString)
      if (match) {
        found.push({
          index: match.index,
          length: match[0].length,
          value: match[0],
          groups: match.groups ? { ...match.groups } : {},
        })
      }
    }

    // Build highlighted HTML
    let html = ""
    let lastIndex = 0
    const colors = [
      "background-color: rgba(99, 102, 241, 0.35); border-bottom: 2px solid rgb(99, 102, 241);",
      "background-color: rgba(34, 197, 94, 0.3); border-bottom: 2px solid rgb(34, 197, 94);",
      "background-color: rgba(245, 158, 11, 0.3); border-bottom: 2px solid rgb(245, 158, 11);",
      "background-color: rgba(236, 72, 153, 0.3); border-bottom: 2px solid rgb(236, 72, 153);",
    ]
    for (let i = 0; i < found.length; i++) {
      const m = found[i]
      const before = testString.slice(lastIndex, m.index)
      const matchText = testString.slice(m.index, m.index + m.length)
      const colorStyle = colors[i % colors.length]

      html += escapeHtml(before)
      html += `<mark style="${colorStyle} color: inherit; padding: 1px 2px; border-radius: 3px;">${escapeHtml(matchText)}</mark>`
      lastIndex = m.index + m.length
    }
    html += escapeHtml(testString.slice(lastIndex))

    return { matches: found, error: "", highlightedHtml: html }
  }, [pattern, testString, flags, flagGlobal])

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setPattern(preset.pattern)
    setFlagGlobal(preset.flags.includes("g"))
    setFlagCase(preset.flags.includes("i"))
  }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Code2 className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Regex Tester</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Test and debug regular expressions with real-time match highlighting
      </p>

      <div className="grid gap-6">
        {/* Pattern Input */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <div>
              <Label htmlFor="regex-pattern" className="text-sm font-medium mb-2 block">
                Regular Expression
              </Label>
              <div className="flex items-center gap-1 font-mono">
                <span className="text-muted-foreground text-lg">/</span>
                <Input
                  id="regex-pattern"
                  className="font-mono text-base h-11 flex-1"
                  placeholder="[a-z]+"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                />
                <span className="text-muted-foreground text-lg">/</span>
                <span className="text-primary font-semibold text-base min-w-[2ch]">{flags}</span>
              </div>
              {error && (
                <div className="flex items-center gap-1.5 mt-2 text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs">{error}</span>
                </div>
              )}
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-4">
              {[
                { label: "Global (g)", checked: flagGlobal, set: setFlagGlobal },
                { label: "Case Insensitive (i)", checked: flagCase, set: setFlagCase },
                { label: "Multiline (m)", checked: flagMultiline, set: setFlagMultiline },
                { label: "Dot All (s)", checked: flagDotAll, set: setFlagDotAll },
              ].map((flag) => (
                <label key={flag.label} className="flex items-center gap-2 cursor-pointer select-none">
                  <Checkbox
                    checked={flag.checked}
                    onCheckedChange={(v) => flag.set(!!v)}
                  />
                  <span className="text-sm text-muted-foreground">{flag.label}</span>
                </label>
              ))}
            </div>

            {/* Presets */}
            <div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-2">
                Quick Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => applyPreset(p)}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Test String */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Test String</CardTitle>
              <CardDescription>Enter text to test against</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                id="regex-test"
                className="min-h-[200px] font-mono text-sm resize-y"
                placeholder="Paste or type your test string here…"
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
              />
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Highlighted Output</span>
                {matches.length > 0 && (
                  <span className="text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {matches.length} match{matches.length !== 1 ? "es" : ""}
                  </span>
                )}
              </CardTitle>
              <CardDescription>Matches are highlighted below</CardDescription>
            </CardHeader>
            <CardContent>
              {highlightedHtml ? (
                <div
                  className="min-h-[200px] font-mono text-sm whitespace-pre-wrap break-all bg-background border border-border rounded-md p-3 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                />
              ) : (
                <div className="min-h-[200px] flex items-center justify-center text-muted-foreground text-sm border border-dashed border-border rounded-md">
                  {pattern && testString ? "No matches found" : "Enter a pattern and test string"}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Match Details */}
        {matches.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="w-4 h-4 text-muted-foreground" />
                Match Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b border-border">
                      <th className="pb-2 pr-4 font-medium">#</th>
                      <th className="pb-2 pr-4 font-medium">Match</th>
                      <th className="pb-2 pr-4 font-medium">Index</th>
                      <th className="pb-2 font-medium">Length</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.slice(0, 50).map((m, i) => (
                      <tr key={i} className="border-b border-border/50 last:border-0">
                        <td className="py-2 pr-4 text-muted-foreground tabular-nums">{i + 1}</td>
                        <td className="py-2 pr-4 font-mono truncate max-w-[200px]">
                          &quot;{m.value}&quot;
                        </td>
                        <td className="py-2 pr-4 font-mono text-muted-foreground tabular-nums">{m.index}</td>
                        <td className="py-2 font-mono text-muted-foreground tabular-nums">{m.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {matches.length > 50 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Showing first 50 of {matches.length} matches
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}
