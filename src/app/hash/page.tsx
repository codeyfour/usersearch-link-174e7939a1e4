"use client"

import { useState, useMemo, useCallback } from "react"
import { Code, Copy, Check, ArrowRightLeft } from "lucide-react"
import CryptoJS from "crypto-js"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

// ─── Encoding Functions ───

function rot13(str: string): string {
  return str.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })
}

function toHex(str: string): string {
  return Array.from(new TextEncoder().encode(str))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(" ")
}

function fromHex(hex: string): string {
  try {
    const bytes = hex.trim().split(/\s+/).map((h) => parseInt(h, 16))
    if (bytes.some(isNaN)) return "[Invalid hex]"
    return new TextDecoder().decode(new Uint8Array(bytes))
  } catch { return "[Invalid hex]" }
}

function toBinary(str: string): string {
  return Array.from(new TextEncoder().encode(str))
    .map((b) => b.toString(2).padStart(8, "0"))
    .join(" ")
}

function fromBinary(bin: string): string {
  try {
    const bytes = bin.trim().split(/\s+/).map((b) => parseInt(b, 2))
    if (bytes.some(isNaN)) return "[Invalid binary]"
    return new TextDecoder().decode(new Uint8Array(bytes))
  } catch { return "[Invalid binary]" }
}

function htmlEncode(str: string): string {
  return str.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }
    return map[c] || c
  })
}

function htmlDecode(str: string): string {
  const txt = document.createElement("textarea")
  txt.innerHTML = str
  return txt.value
}

interface Codec {
  label: string
  encode: (s: string) => string
  decode: (s: string) => string
  color: string
}

const CODECS: Codec[] = [
  { label: "Base64", encode: (s) => btoa(unescape(encodeURIComponent(s))), decode: (s) => { try { return decodeURIComponent(escape(atob(s.trim()))) } catch { return "[Invalid Base64]" } }, color: "text-sky-400" },
  { label: "URL", encode: (s) => encodeURIComponent(s), decode: (s) => { try { return decodeURIComponent(s) } catch { return "[Invalid URL encoding]" } }, color: "text-emerald-400" },
  { label: "Hex", encode: toHex, decode: fromHex, color: "text-amber-400" },
  { label: "HTML Entities", encode: htmlEncode, decode: htmlDecode, color: "text-rose-400" },
  { label: "ROT13", encode: rot13, decode: rot13, color: "text-purple-400" },
  { label: "Binary", encode: toBinary, decode: fromBinary, color: "text-orange-400" },
]

interface HashDef { label: string; fn: (s: string) => string; color: string }

const HASHES: HashDef[] = [
  { label: "MD5", fn: (s) => CryptoJS.MD5(s).toString(), color: "text-amber-400" },
  { label: "SHA-1", fn: (s) => CryptoJS.SHA1(s).toString(), color: "text-sky-400" },
  { label: "SHA-256", fn: (s) => CryptoJS.SHA256(s).toString(), color: "text-emerald-400" },
  { label: "SHA-512", fn: (s) => CryptoJS.SHA512(s).toString(), color: "text-rose-400" },
]

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback(async () => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [text])
  return (
    <Button size="icon" variant="ghost" className="shrink-0 h-7 w-7 text-muted-foreground hover:text-primary" onClick={copy} disabled={!text}>
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
    </Button>
  )
}

export default function EncoderDecoderPage() {
  const [input, setInput] = useState("")
  const [mode, setMode] = useState<"encode" | "decode">("encode")

  const encodings = useMemo(() => {
    if (!input) return CODECS.map(() => "")
    return CODECS.map((c) => {
      try { return mode === "encode" ? c.encode(input) : c.decode(input) }
      catch { return "[Error]" }
    })
  }, [input, mode])

  const hashes = useMemo(() => {
    if (!input) return HASHES.map(() => "")
    return HASHES.map((h) => h.fn(input))
  }, [input])

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Code className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Encoder / Decoder</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Encode &amp; decode Base64, URL, Hex, HTML, ROT13, Binary — plus MD5, SHA-1, SHA-256, SHA-512 hashing
      </p>

      {/* Input */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Input</CardTitle>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${mode === "encode" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                onClick={() => setMode("encode")}
              >
                Encode
              </button>
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${mode === "decode" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                onClick={() => setMode("decode")}
              >
                Decode
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            className="min-h-[120px] font-mono text-sm resize-y"
            placeholder={mode === "encode" ? "Type text to encode…" : "Paste encoded text to decode…"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="encoding" className="space-y-4">
        <TabsList>
          <TabsTrigger value="encoding" className="gap-1.5">
            <ArrowRightLeft className="w-3.5 h-3.5" /> Encoding
          </TabsTrigger>
          <TabsTrigger value="hashing" className="gap-1.5">
            # Hashing
          </TabsTrigger>
        </TabsList>

        {/* Encoding Tab */}
        <TabsContent value="encoding">
          <div className="grid gap-3 sm:grid-cols-2">
            {CODECS.map((codec, i) => (
              <Card key={codec.label}>
                <CardContent className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className={`text-xs font-semibold uppercase tracking-wider ${codec.color}`}>
                      {codec.label}
                    </Label>
                    <CopyBtn text={encodings[i]} />
                  </div>
                  <div className="bg-background border border-border rounded-md px-3 py-2 overflow-x-auto max-h-28 overflow-y-auto">
                    <code className="text-xs font-mono text-muted-foreground whitespace-pre-wrap break-all block">
                      {encodings[i] || <span className="italic text-muted-foreground/40">—</span>}
                    </code>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Hashing Tab */}
        <TabsContent value="hashing">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Hashes are one-way — they cannot be decoded</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {HASHES.map((h, i) => (
                <div key={h.label} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label className={`text-xs font-semibold uppercase tracking-wider ${h.color}`}>{h.label}</Label>
                    <CopyBtn text={hashes[i]} />
                  </div>
                  <div className="bg-background border border-border rounded-md px-3 py-2.5 overflow-x-auto">
                    <code className="text-sm font-mono text-muted-foreground whitespace-nowrap block">
                      {hashes[i] || <span className="italic text-muted-foreground/40">Type text to generate hash…</span>}
                    </code>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
