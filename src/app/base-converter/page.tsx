"use client"

import { useState, useCallback } from "react"
import { Binary, Copy, Check, ArrowRightLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

type Base = "decimal" | "hexadecimal" | "octal" | "binary"

const BASES: { key: Base; label: string; prefix: string; radix: number; color: string; placeholder: string; validate: RegExp }[] = [
  { key: "decimal", label: "Decimal", prefix: "", radix: 10, color: "text-emerald-400", placeholder: "255", validate: /^[0-9]+$/ },
  { key: "hexadecimal", label: "Hexadecimal", prefix: "0x", radix: 16, color: "text-sky-400", placeholder: "FF", validate: /^[0-9a-fA-F]+$/ },
  { key: "octal", label: "Octal", prefix: "0o", radix: 8, color: "text-amber-400", placeholder: "377", validate: /^[0-7]+$/ },
  { key: "binary", label: "Binary", prefix: "0b", radix: 2, color: "text-rose-400", placeholder: "11111111", validate: /^[01]+$/ },
]

function formatBinary(bin: string): string {
  const padded = bin.padStart(Math.ceil(bin.length / 4) * 4, "0")
  return padded.replace(/(.{4})/g, "$1 ").trim()
}

export default function BaseConverterPage() {
  const [activeBase, setActiveBase] = useState<Base>("decimal")
  const [inputValue, setInputValue] = useState("255")
  const [error, setError] = useState("")
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const parsedValue = (() => {
    if (!inputValue.trim()) return null
    const base = BASES.find((b) => b.key === activeBase)!
    if (!base.validate.test(inputValue.trim())) return null
    try {
      const val = parseInt(inputValue.trim(), base.radix)
      if (isNaN(val) || val < 0) return null
      return val
    } catch {
      return null
    }
  })()

  const handleInputChange = (value: string, base: Base) => {
    const b = BASES.find((x) => x.key === base)!
    const cleaned = value.trim()

    if (cleaned === "") {
      setInputValue("")
      setActiveBase(base)
      setError("")
      return
    }

    if (!b.validate.test(cleaned)) {
      setError(`Invalid ${b.label.toLowerCase()} character`)
      setInputValue(cleaned)
      setActiveBase(base)
      return
    }

    setError("")
    setInputValue(cleaned)
    setActiveBase(base)
  }

  const getConvertedValue = (base: typeof BASES[number]): string => {
    if (parsedValue === null) return ""
    return parsedValue.toString(base.radix).toUpperCase()
  }

  const handleCopy = useCallback(async (text: string, key: string) => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }, [])

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Binary className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Base Converter</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Convert numbers between decimal, hexadecimal, octal, and binary
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {BASES.map((base) => {
          const converted = getConvertedValue(base)
          const isActive = activeBase === base.key
          const displayValue = isActive ? inputValue : converted
          const isCopied = copiedKey === base.key

          return (
            <Card
              key={base.key}
              className={isActive ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20" : ""}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <Label className={`text-xs font-semibold uppercase tracking-wider ${base.color}`}>
                    {base.label}
                  </Label>
                  {base.prefix && (
                    <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                      {base.prefix}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    className="font-mono text-base h-11"
                    placeholder={base.placeholder}
                    value={isActive ? inputValue : converted}
                    onChange={(e) => handleInputChange(e.target.value, base.key)}
                    onFocus={() => {
                      if (!isActive && converted) {
                        setActiveBase(base.key)
                        setInputValue(converted)
                        setError("")
                      }
                    }}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="shrink-0 text-muted-foreground hover:text-primary h-9 w-9"
                    onClick={() => handleCopy(displayValue, base.key)}
                    disabled={!displayValue}
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>

                {/* Binary formatted display */}
                {base.key === "binary" && converted && !isActive && (
                  <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider">
                    {formatBinary(converted)}
                  </p>
                )}
                {base.key === "binary" && isActive && inputValue && !error && (
                  <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider">
                    {formatBinary(inputValue)}
                  </p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-400 mt-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          {error}
        </p>
      )}

      {/* Quick Reference */}
      {parsedValue !== null && (
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
              Quick Reference
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {BASES.map((base) => {
                const val = getConvertedValue(base)
                return (
                  <div key={base.key} className="bg-background rounded-md border border-border px-3 py-2">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider block mb-1 ${base.color}`}>
                      {base.label}
                    </span>
                    <span className="font-mono text-sm block truncate">
                      {base.prefix}{val}
                    </span>
                  </div>
                )
              })}
            </div>
            {parsedValue !== null && (
              <p className="text-xs text-muted-foreground mt-3">
                ASCII: <span className="font-mono">{parsedValue >= 32 && parsedValue <= 126 ? `"${String.fromCharCode(parsedValue)}"` : "N/A (non-printable)"}</span>
                {" · "}
                Bits needed: <span className="font-mono">{parsedValue === 0 ? 1 : Math.floor(Math.log2(parsedValue)) + 1}</span>
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
