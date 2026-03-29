"use client"

import { useState, useMemo } from "react"
import { Network, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// ─── IP Math Utilities ───

function ipToLong(ip: string): number {
  const parts = ip.split(".").map(Number)
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function longToIp(long: number): string {
  return [
    (long >>> 24) & 255,
    (long >>> 16) & 255,
    (long >>> 8) & 255,
    long & 255,
  ].join(".")
}

function cidrToMask(prefix: number): number {
  return prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
}

function isValidIp(ip: string): boolean {
  const parts = ip.split(".")
  if (parts.length !== 4) return false
  return parts.every((p) => {
    const n = Number(p)
    return !isNaN(n) && n >= 0 && n <= 255 && String(n) === p
  })
}

interface SubnetResult {
  networkAddress: string
  broadcastAddress: string
  subnetMask: string
  wildcardMask: string
  firstUsable: string
  lastUsable: string
  totalUsable: number
  prefix: number
  ipClass: string
}

function calculateSubnet(ip: string, prefix: number): SubnetResult {
  const ipLong = ipToLong(ip)
  const mask = cidrToMask(prefix)
  const wildcard = ~mask >>> 0
  const network = (ipLong & mask) >>> 0
  const broadcast = (network | wildcard) >>> 0

  const totalUsable = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2
  const firstUsable = prefix >= 31 ? network : network + 1
  const lastUsable = prefix >= 31 ? broadcast : broadcast - 1

  // Determine class
  const firstOctet = (network >>> 24) & 255
  let ipClass = "A"
  if (firstOctet >= 224) ipClass = "D (Multicast)"
  else if (firstOctet >= 192) ipClass = "C"
  else if (firstOctet >= 128) ipClass = "B"

  return {
    networkAddress: longToIp(network),
    broadcastAddress: longToIp(broadcast),
    subnetMask: longToIp(mask),
    wildcardMask: longToIp(wildcard),
    firstUsable: longToIp(firstUsable),
    lastUsable: longToIp(lastUsable),
    totalUsable,
    prefix,
    ipClass,
  }
}

// ─── Component ───

interface ResultCardProps {
  label: string
  value: string | number
  accent?: boolean
  mono?: boolean
}

function ResultCard({ label, value, accent, mono = true }: ResultCardProps) {
  return (
    <Card className={accent ? "border-primary/30 bg-primary/5" : ""}>
      <CardContent className="p-4">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className={`text-base font-semibold ${mono ? "font-mono" : ""} ${accent ? "text-primary" : ""} tabular-nums`}>
          {value}
        </p>
      </CardContent>
    </Card>
  )
}

export default function SubnettingPage() {
  const [input, setInput] = useState("192.168.1.0/24")

  const result = useMemo(() => {
    const trimmed = input.trim()
    const parts = trimmed.split("/")
    if (parts.length !== 2) return null

    const ip = parts[0]
    const prefix = parseInt(parts[1], 10)

    if (!isValidIp(ip)) return null
    if (isNaN(prefix) || prefix < 0 || prefix > 32) return null

    return calculateSubnet(ip, prefix)
  }, [input])

  const hasInput = input.trim().length > 0
  const isInvalid = hasInput && !result

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Network className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Subnet Calculator</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Enter an IP address with CIDR notation to calculate subnet details
      </p>

      {/* Input */}
      <Card className="mb-6">
        <CardContent className="p-5">
          <Label htmlFor="cidr-input" className="text-sm font-medium mb-2 block">
            IP / CIDR
          </Label>
          <div className="relative">
            <Input
              id="cidr-input"
              type="text"
              placeholder="192.168.1.0/24"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className={`font-mono text-base h-11 ${isInvalid ? "border-red-500/50 focus-visible:ring-red-500" : ""}`}
            />
            {isInvalid && (
              <div className="flex items-center gap-1.5 mt-2 text-red-400">
                <AlertCircle className="w-3.5 h-3.5" />
                <span className="text-xs">
                  Invalid format. Use IP/CIDR notation (e.g. 10.0.0.0/8)
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in-0 duration-300">
          <ResultCard label="Network Address" value={result.networkAddress} accent />
          <ResultCard label="Broadcast Address" value={result.broadcastAddress} />
          <ResultCard label="Subnet Mask" value={result.subnetMask} />
          <ResultCard label="Wildcard Mask" value={result.wildcardMask} />
          <ResultCard label="First Usable IP" value={result.firstUsable} accent />
          <ResultCard label="Last Usable IP" value={result.lastUsable} accent />
          <ResultCard label="Total Usable Hosts" value={result.totalUsable.toLocaleString()} />
          <ResultCard label="CIDR Prefix" value={`/${result.prefix}`} />
          <ResultCard label="IP Class" value={`Class ${result.ipClass}`} mono={false} />
        </div>
      )}

      {/* Empty State */}
      {!result && !isInvalid && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <p className="text-sm">Enter an IP/CIDR to see results</p>
        </div>
      )}
    </div>
  )
}
