"use client"

import { useState, useCallback } from "react"
import { Wifi, Search, Loader2, AlertCircle, Copy, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

interface MacResult {
  mac: string
  vendor: string
  prefix: string
}

function normalizeMac(raw: string): string {
  return raw.replace(/[^a-fA-F0-9]/g, "").toUpperCase()
}

function formatMac(hex: string): string {
  const padded = hex.padEnd(12, "0").slice(0, 12)
  return padded.match(/.{2}/g)!.join(":")
}

// Inline OUI database (top ~120 vendors covering vast majority of devices)
const OUI_DB: Record<string, string> = {
  "000C29": "VMware", "005056": "VMware", "001C14": "VMware",
  "0050C2": "IEEE Registration Authority", "FCEDB9": "Shenzhen SEI Robotics",
  "00155D": "Microsoft (Hyper-V)", "002248": "Microsoft",
  "0003FF": "Microsoft",
  "000C76": "Micro-Star International",
  "080027": "Oracle VirtualBox",
  "0A0027": "Oracle VirtualBox",
  "001A11": "Google",  "3C5AB4": "Google", "F4F5D8": "Google",
  "F8E968": "Google", "94EB2C": "Google",
  "3C22FB": "Apple", "A4B197": "Apple", "F0D1A9": "Apple",
  "AC87A3": "Apple", "28CF51": "Apple", "D0817A": "Apple",
  "F0B479": "Apple", "A860B6": "Apple", "DC2B2A": "Apple",
  "3CE072": "Apple", "BC9FEF": "Apple", "78CA39": "Apple",
  "14109F": "Apple", "60FACD": "Apple", "70CD0D": "Apple",
  "805A04": "Apple", "A4D18C": "Apple", "A8206A": "Apple",
  "B8C111": "Apple", "C82A14": "Apple", "34363B": "Apple",
  "18AF8F": "Apple", "F4F951": "Apple", "3C7D0A": "Apple",
  "2CB43A": "Apple", "4C3275": "Apple",
  "B4B024": "Samsung", "A0CBFD": "Samsung", "78D6F0": "Samsung",
  "D0176A": "Samsung", "94350A": "Samsung", "E4B021": "Samsung",
  "C44619": "Samsung", "1C5A3E": "Samsung",
  "E894F6": "TP-Link", "5C628B": "TP-Link", "1062EB": "TP-Link",
  "C0E42D": "TP-Link", "60E327": "TP-Link", "AC15A2": "TP-Link",
  "500487": "TP-Link",
  "F07959": "Intel", "4CEB42": "Intel", "8CF312": "Intel",
  "80000B": "Intel", "7C7A91": "Intel", "5CE0C5": "Intel",
  "00D861": "Intel", "DC7196": "Intel", "4854D2": "Intel",
  "3423BA": "Intel",
  "001B21": "Intel",
  "9C293F": "Intel",
  "3497F6": "ASUSTek", "2CFDA1": "ASUSTek", "1CB72C": "ASUSTek",
  "04D4C4": "ASUSTek", "AC220B": "ASUSTek",
  "6C72E7": "Dell", "509A4C": "Dell", "D4BE27": "Dell",
  "1866DA": "Dell", "F48E38": "Dell",
  "28D244": "Lenovo", "E8F408": "Lenovo", "8C8CAA": "Lenovo",
  "D0B1C0": "Lenovo",
  "001E68": "Hewlett-Packard", "3C4A92": "Hewlett-Packard",
  "9C8E99": "Hewlett-Packard", "D07E35": "Hewlett-Packard",
  "009069": "Juniper Networks", "88E0F3": "Juniper Networks",
  "000E38": "Cisco", "0026CB": "Cisco", "D4AD71": "Cisco",
  "70F396": "Cisco", "00259E": "Cisco", "547C69": "Cisco",
  "5835D9": "Cisco", "001B0D": "Cisco",
  "001217": "Cisco-Linksys", "C0C1C0": "Cisco-Linksys",
  "E8DE27": "TP-Link", "E4BEED": "Netgear", "A42B8C": "Netgear",
  "28C68E": "Netgear", "C43DC7": "Netgear",
  "AA0003": "QEMU Virtual NIC",
  "525400": "QEMU/KVM VirtIO",
  "005069": "Pixar",
  "B827EB": "Raspberry Pi", "DC:A6:32": "Raspberry Pi", "E45F01": "Raspberry Pi",
  "408D5C": "GIGA-BYTE Technology",
  "AC1F6B": "Super Micro Computer",
  "0C9D92": "ASUSTek",
  "4CCC6A": "Realtek", "EC086B": "TP-Link",
  "D83ADD": "Raspberry Pi Foundation",
  "00E04C": "Realtek", "52540A": "Realtek",
  "D4F547": "Espressif (ESP32/ESP8266)",
  "24D7EB": "Espressif",
  "BCDDC2": "Espressif",
  "240AC4": "Espressif",
  "A4CF12": "Espressif",
  "48E729": "Espressif",
  "3C6105": "Espressif",
  "7CDFA1": "Espressif",
  "4C7525": "Espressif",
  "2462AB": "Espressif",
  "30AEA4": "Espressif",
  "7C9EBD": "Espressif",
  "684774": "TP-Link",
  "0025AB": "Amazon Technologies",
  "FCA667": "Amazon Technologies",
  "747548": "Amazon Technologies",
  "F0272D": "Amazon Technologies",
}

function lookupLocal(mac: string): string | null {
  const hex = normalizeMac(mac)
  if (hex.length < 6) return null
  const prefix = hex.slice(0, 6).toUpperCase()
  return OUI_DB[prefix] || null
}

async function lookupRemote(mac: string): Promise<string> {
  const res = await fetch(`/api/mac?mac=${encodeURIComponent(mac)}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || "Vendor not found")
  }
  const data = await res.json()
  return data.vendor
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

export default function MacLookupPage() {
  const [mac, setMac] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MacResult | null>(null)
  const [error, setError] = useState("")

  const handleLookup = async () => {
    const raw = mac.trim()
    if (!raw) { setError("Enter a MAC address"); return }

    const hex = normalizeMac(raw)
    if (hex.length < 6) { setError("MAC address too short (need at least 6 hex chars)"); return }

    setError("")
    setResult(null)

    const prefix = hex.slice(0, 6).toUpperCase()
    const formatted = formatMac(hex)

    // Try local first
    const localResult = lookupLocal(raw)
    if (localResult) {
      setResult({ mac: formatted, vendor: localResult, prefix: prefix.match(/.{2}/g)!.join(":") })
      return
    }

    // Fallback to remote
    setLoading(true)
    try {
      const vendor = await lookupRemote(raw)
      setResult({ mac: formatted, vendor, prefix: prefix.match(/.{2}/g)!.join(":") })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed")
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") handleLookup() }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
          <Wifi className="w-5 h-5 text-cyan-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">MAC Address Vendor</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Identify network device manufacturer from a MAC address (OUI lookup)
      </p>

      <Card className="mb-6">
        <CardContent className="p-5">
          <Label className="text-sm font-medium mb-2 block">MAC Address</Label>
          <div className="flex gap-3">
            <Input className="font-mono h-11 text-base flex-1" placeholder="AA:BB:CC:DD:EE:FF" value={mac} onChange={(e) => setMac(e.target.value)} onKeyDown={handleKey} />
            <Button onClick={handleLookup} disabled={loading} className="h-11 px-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Supports formats: AA:BB:CC:DD:EE:FF, AA-BB-CC-DD-EE-FF, AABB.CCDD.EEFF, AABBCCDDEEFF</p>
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
        <Card className="animate-fade-in glow-green">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="text-center sm:text-left">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">MAC Address</p>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <p className="text-lg font-mono font-bold">{result.mac}</p>
                  <CopyBtn text={result.mac} />
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">OUI Prefix</p>
                <p className="text-lg font-mono font-bold text-primary">{result.prefix}</p>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Vendor / Manufacturer</p>
                <p className="text-lg font-bold text-emerald-400">{result.vendor}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!result && !error && !loading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Enter a MAC address to identify the device manufacturer</p>
        </div>
      )}
    </div>
  )
}
