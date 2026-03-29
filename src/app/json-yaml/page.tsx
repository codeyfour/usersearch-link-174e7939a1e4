"use client"

import { useState, useCallback } from "react"
import { Braces, ArrowRightLeft, Copy, Check, Trash2, WrapText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

// ─── Simple YAML serializer (JSON → YAML string) ───
function jsonToYaml(obj: unknown, indent = 0): string {
  const pad = "  ".repeat(indent)
  if (obj === null || obj === undefined) return "null"
  if (typeof obj === "boolean") return obj ? "true" : "false"
  if (typeof obj === "number") return String(obj)
  if (typeof obj === "string") {
    if (/[\n:#{}\[\],&*?|>!'"%@`]/.test(obj) || obj.trim() !== obj || obj === "") {
      return JSON.stringify(obj)
    }
    return obj
  }
  if (Array.isArray(obj)) {
    if (obj.length === 0) return "[]"
    return obj.map((item) => {
      const val = jsonToYaml(item, indent + 1)
      if (typeof item === "object" && item !== null && !Array.isArray(item)) {
        const lines = val.split("\n")
        return `${pad}- ${lines[0]}\n${lines.slice(1).map((l) => `${pad}  ${l}`).join("\n")}`.trimEnd()
      }
      return `${pad}- ${val}`
    }).join("\n")
  }
  if (typeof obj === "object") {
    const entries = Object.entries(obj as Record<string, unknown>)
    if (entries.length === 0) return "{}"
    return entries.map(([key, val]) => {
      const k = /[\s:#{}\[\],&*?|>!'"%@`]/.test(key) ? JSON.stringify(key) : key
      if (typeof val === "object" && val !== null) {
        return `${pad}${k}:\n${jsonToYaml(val, indent + 1)}`
      }
      return `${pad}${k}: ${jsonToYaml(val, indent + 1)}`
    }).join("\n")
  }
  return String(obj)
}

// ─── Simple YAML parser (YAML string → JSON object) ───
function yamlToJson(yaml: string): unknown {
  const lines = yaml.split("\n")
  let idx = 0

  function getIndent(line: string): number {
    const m = line.match(/^(\s*)/)
    return m ? m[1].length : 0
  }

  function parseValue(val: string): unknown {
    const v = val.trim()
    if (v === "" || v === "null" || v === "~") return null
    if (v === "true") return true
    if (v === "false") return false
    if (/^-?\d+$/.test(v)) return parseInt(v, 10)
    if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v)
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1)
    if (v.startsWith("[") || v.startsWith("{")) {
      try { return JSON.parse(v) } catch { return v }
    }
    return v
  }

  function parseBlock(minIndent: number): unknown {
    // Peek at current structure
    while (idx < lines.length) {
      const line = lines[idx]
      if (line.trim() === "" || line.trim().startsWith("#")) { idx++; continue }
      break
    }
    if (idx >= lines.length) return null

    const firstLine = lines[idx]
    const firstTrimmed = firstLine.trim()

    // Array?
    if (firstTrimmed.startsWith("- ")) {
      const arr: unknown[] = []
      const baseIndent = getIndent(firstLine)
      while (idx < lines.length) {
        const line = lines[idx]
        if (line.trim() === "" || line.trim().startsWith("#")) { idx++; continue }
        const ind = getIndent(line)
        if (ind < baseIndent) break
        if (ind === baseIndent && line.trim().startsWith("- ")) {
          const rest = line.trim().slice(2)
          if (rest.includes(": ") || rest.endsWith(":")) {
            // Array of objects inline start
            idx++
            const obj: Record<string, unknown> = {}
            if (rest.includes(": ")) {
              const colonIdx = rest.indexOf(": ")
              const k = rest.slice(0, colonIdx).trim()
              const v = rest.slice(colonIdx + 2).trim()
              obj[k] = v ? parseValue(v) : parseBlock(ind + 2)
            } else if (rest.endsWith(":")) {
              const k = rest.slice(0, -1).trim()
              obj[k] = parseBlock(ind + 2)
            }
            // Continue reading object properties at deeper indent
            while (idx < lines.length) {
              const nl = lines[idx]
              if (nl.trim() === "" || nl.trim().startsWith("#")) { idx++; continue }
              const ni = getIndent(nl)
              if (ni <= baseIndent) break
              if (nl.trim().includes(": ") || nl.trim().endsWith(":")) {
                const t = nl.trim()
                const ci = t.indexOf(": ")
                if (ci !== -1) {
                  const kk = t.slice(0, ci).trim()
                  const vv = t.slice(ci + 2).trim()
                  idx++
                  obj[kk] = vv ? parseValue(vv) : parseBlock(ni + 2)
                } else {
                  const kk = t.slice(0, -1).trim()
                  idx++
                  obj[kk] = parseBlock(ni + 2)
                }
              } else {
                break
              }
            }
            arr.push(obj)
          } else {
            arr.push(parseValue(rest))
            idx++
          }
        } else {
          break
        }
      }
      return arr
    }

    // Object?
    if (firstTrimmed.includes(": ") || firstTrimmed.endsWith(":")) {
      const obj: Record<string, unknown> = {}
      const baseIndent = getIndent(firstLine)
      while (idx < lines.length) {
        const line = lines[idx]
        if (line.trim() === "" || line.trim().startsWith("#")) { idx++; continue }
        const ind = getIndent(line)
        if (ind < baseIndent) break
        if (ind > baseIndent) break
        const t = line.trim()
        const colonIdx = t.indexOf(": ")
        if (colonIdx !== -1) {
          let key = t.slice(0, colonIdx).trim()
          if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1)
          const val = t.slice(colonIdx + 2).trim()
          idx++
          obj[key] = val ? parseValue(val) : parseBlock(baseIndent + 2)
        } else if (t.endsWith(":")) {
          let key = t.slice(0, -1).trim()
          if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1)
          idx++
          obj[key] = parseBlock(baseIndent + 2)
        } else {
          break
        }
      }
      return obj
    }

    idx++
    return parseValue(firstTrimmed)
  }

  return parseBlock(0)
}

function CopyBtn({ text }: { text: string }) {
  const [c, setC] = useState(false)
  const copy = useCallback(async () => {
    if (!text) return
    await navigator.clipboard.writeText(text); setC(true); setTimeout(() => setC(false), 1500)
  }, [text])
  return (
    <Button size="sm" variant="outline" className="text-xs h-7 gap-1.5" onClick={copy} disabled={!text}>
      {c ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
      {c ? "Copied" : "Copy"}
    </Button>
  )
}

export default function JsonYamlPage() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState("")
  const [mode, setMode] = useState<"format" | "json2yaml" | "yaml2json">("format")

  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, 2))
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON")
      setOutput("")
    }
  }, [input])

  const handleMinify = useCallback(() => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed))
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON")
      setOutput("")
    }
  }, [input])

  const handleJsonToYaml = useCallback(() => {
    try {
      const parsed = JSON.parse(input)
      setOutput(jsonToYaml(parsed))
      setError("")
      setMode("json2yaml")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON")
      setOutput("")
    }
  }, [input])

  const handleYamlToJson = useCallback(() => {
    try {
      const parsed = yamlToJson(input)
      setOutput(JSON.stringify(parsed, null, 2))
      setError("")
      setMode("yaml2json")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid YAML")
      setOutput("")
    }
  }, [input])

  const handleSwap = () => {
    setInput(output)
    setOutput("")
    setError("")
  }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-6xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
          <Braces className="w-5 h-5 text-amber-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">JSON / YAML Formatter</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Format, minify, and convert bidirectionally between JSON and YAML
      </p>

      {/* Actions */}
      <Card className="mb-6">
        <CardContent className="p-4 flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={handleFormat} className="text-xs h-8 gap-1.5">
            <WrapText className="w-3.5 h-3.5" /> Format JSON
          </Button>
          <Button size="sm" variant="outline" onClick={handleMinify} className="text-xs h-8">
            Minify JSON
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button size="sm" variant="outline" onClick={handleJsonToYaml} className="text-xs h-8 gap-1.5">
            JSON → YAML
          </Button>
          <Button size="sm" variant="outline" onClick={handleYamlToJson} className="text-xs h-8 gap-1.5">
            YAML → JSON
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button size="sm" variant="ghost" onClick={handleSwap} className="text-xs h-8 gap-1.5" disabled={!output}>
            <ArrowRightLeft className="w-3.5 h-3.5" /> Swap
          </Button>
          <Button size="sm" variant="ghost" onClick={() => { setInput(""); setOutput(""); setError("") }} className="text-xs h-8 gap-1.5">
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Card className="mb-4 border-red-500/30">
          <CardContent className="p-3 text-red-400 text-xs font-mono">{error}</CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Input</CardTitle>
              <span className="text-[10px] font-mono text-muted-foreground">{input.length} chars</span>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              className="min-h-[400px] font-mono text-xs resize-y leading-relaxed"
              placeholder='Paste JSON or YAML here…\n\n{"name":"John","age":30}'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
            />
          </CardContent>
        </Card>

        {/* Output */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Output</CardTitle>
              <CopyBtn text={output} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="min-h-[400px] bg-background border border-border rounded-md p-3 overflow-auto">
              <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {output || <span className="italic text-muted-foreground/40">Output will appear here…</span>}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
