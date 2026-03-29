"use client"

import { useState, useCallback } from "react"
import { ShieldCheck, Copy, Check, Terminal } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"

type Permissions = [boolean, boolean, boolean] // read, write, execute

function permToOctal(perm: Permissions): number {
  return (perm[0] ? 4 : 0) + (perm[1] ? 2 : 0) + (perm[2] ? 1 : 0)
}

function permToSymbolic(perm: Permissions): string {
  return (perm[0] ? "r" : "-") + (perm[1] ? "w" : "-") + (perm[2] ? "x" : "-")
}

const PRESETS = [
  { label: "755", owner: [true, true, true] as Permissions, group: [true, false, true] as Permissions, others: [true, false, true] as Permissions },
  { label: "644", owner: [true, true, false] as Permissions, group: [true, false, false] as Permissions, others: [true, false, false] as Permissions },
  { label: "777", owner: [true, true, true] as Permissions, group: [true, true, true] as Permissions, others: [true, true, true] as Permissions },
  { label: "700", owner: [true, true, true] as Permissions, group: [false, false, false] as Permissions, others: [false, false, false] as Permissions },
  { label: "600", owner: [true, true, false] as Permissions, group: [false, false, false] as Permissions, others: [false, false, false] as Permissions },
  { label: "444", owner: [true, false, false] as Permissions, group: [true, false, false] as Permissions, others: [true, false, false] as Permissions },
]

export default function ChmodPage() {
  const [owner, setOwner] = useState<Permissions>([true, true, true])
  const [group, setGroup] = useState<Permissions>([true, false, true])
  const [others, setOthers] = useState<Permissions>([true, false, true])
  const [copied, setCopied] = useState(false)

  const octal = `${permToOctal(owner)}${permToOctal(group)}${permToOctal(others)}`
  const symbolic = `-${permToSymbolic(owner)}${permToSymbolic(group)}${permToSymbolic(others)}`
  const command = `chmod ${octal} filename`

  const handleCopy = useCallback(async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [])

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setOwner([...preset.owner])
    setGroup([...preset.group])
    setOthers([...preset.others])
  }

  const PermRow = ({
    label,
    perm,
    setPerm,
    color,
  }: {
    label: string
    perm: Permissions
    setPerm: (p: Permissions) => void
    color: string
  }) => (
    <div className="flex items-center gap-6">
      <span className={`text-sm font-semibold w-16 ${color}`}>{label}</span>
      {(["Read", "Write", "Execute"] as const).map((name, i) => (
        <label
          key={name}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <Checkbox
            checked={perm[i]}
            onCheckedChange={(checked) => {
              const next = [...perm] as Permissions
              next[i] = !!checked
              setPerm(next)
            }}
          />
          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            {name}
          </span>
        </label>
      ))}
      <span className="ml-auto text-sm font-mono text-muted-foreground tabular-nums">
        {permToOctal(perm)}
      </span>
    </div>
  )

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Chmod Calculator</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Interactive Unix file permissions calculator
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Permissions Matrix */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Permissions</CardTitle>
            <CardDescription>Toggle permissions for each user class</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <PermRow label="Owner" perm={owner} setPerm={setOwner} color="text-emerald-400" />
            <Separator />
            <PermRow label="Group" perm={group} setPerm={setGroup} color="text-sky-400" />
            <Separator />
            <PermRow label="Others" perm={others} setPerm={setOthers} color="text-amber-400" />
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          {/* Octal */}
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Octal Value
              </p>
              <div className="flex items-center justify-between">
                <span className="text-4xl font-bold font-mono tracking-widest text-primary">
                  {octal}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-primary"
                  onClick={() => handleCopy(octal)}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Symbolic */}
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Symbolic Notation
              </p>
              <p className="text-lg font-mono font-semibold tracking-wider">
                {symbolic}
              </p>
            </CardContent>
          </Card>

          {/* Command */}
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Command
              </p>
              <div className="flex items-center gap-2 bg-background rounded-md px-3 py-2 border border-border">
                <Terminal className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <code className="text-sm font-mono flex-1">{command}</code>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-primary"
                  onClick={() => handleCopy(command)}
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Presets */}
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Quick Presets
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    variant={octal === preset.label ? "default" : "outline"}
                    size="sm"
                    className="font-mono text-xs"
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
