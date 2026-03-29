"use client"

import { useState, useMemo, useCallback } from "react"
import { Clock, Copy, Check, RotateCcw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

// ─── Cron Description Engine ───

function describeField(value: string, unit: string, names?: string[]): string {
  if (value === "*") return `every ${unit}`
  if (value.includes("/")) {
    const [, step] = value.split("/")
    return `every ${step} ${unit}${Number(step) > 1 ? "s" : ""}`
  }
  if (value.includes(",")) {
    const parts = value.split(",").map((v) => (names ? names[Number(v)] || v : v))
    return `at ${unit} ${parts.join(", ")}`
  }
  if (value.includes("-")) {
    const [start, end] = value.split("-")
    const s = names ? names[Number(start)] || start : start
    const e = names ? names[Number(end)] || end : end
    return `${unit} ${s} through ${e}`
  }
  const display = names ? names[Number(value)] || value : value
  return `at ${unit} ${display}`
}

const MONTH_NAMES = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function describeCron(expression: string): string {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) return "Expression must have exactly 5 fields"

  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts

  // Validate basic characters
  const validChars = /^[0-9*,\-/]+$/
  for (const p of parts) {
    if (!validChars.test(p)) return `Invalid character in field "${p}"`
  }

  const segments: string[] = []

  // Minutes
  if (minute === "*") segments.push("Every minute")
  else if (minute.includes("/")) {
    const step = minute.split("/")[1]
    segments.push(`Every ${step} minute${Number(step) > 1 ? "s" : ""}`)
  } else {
    segments.push(`At minute ${minute}`)
  }

  // Hours
  if (hour !== "*") {
    if (hour.includes("/")) {
      const step = hour.split("/")[1]
      segments.push(`every ${step} hour${Number(step) > 1 ? "s" : ""}`)
    } else if (hour.includes(",")) {
      segments.push(`at hour ${hour}`)
    } else if (hour.includes("-")) {
      const [s, e] = hour.split("-")
      segments.push(`between ${s}:00 and ${e}:59`)
    } else {
      segments.push(`past hour ${hour}`)
    }
  }

  // Day of month
  if (dayOfMonth !== "*") {
    if (dayOfMonth.includes("/")) {
      const step = dayOfMonth.split("/")[1]
      segments.push(`every ${step} days`)
    } else {
      segments.push(`on day ${dayOfMonth} of the month`)
    }
  }

  // Month
  if (month !== "*") {
    if (month.includes(",")) {
      const names = month.split(",").map((m) => MONTH_NAMES[Number(m)] || m)
      segments.push(`in ${names.join(", ")}`)
    } else if (month.includes("-")) {
      const [s, e] = month.split("-")
      segments.push(`from ${MONTH_NAMES[Number(s)] || s} to ${MONTH_NAMES[Number(e)] || e}`)
    } else {
      segments.push(`in ${MONTH_NAMES[Number(month)] || month}`)
    }
  }

  // Day of week
  if (dayOfWeek !== "*") {
    if (dayOfWeek.includes(",")) {
      const names = dayOfWeek.split(",").map((d) => DAY_NAMES[Number(d)] || d)
      segments.push(`on ${names.join(", ")}`)
    } else if (dayOfWeek.includes("-")) {
      const [s, e] = dayOfWeek.split("-")
      segments.push(`${DAY_NAMES[Number(s)] || s} through ${DAY_NAMES[Number(e)] || e}`)
    } else {
      segments.push(`on ${DAY_NAMES[Number(dayOfWeek)] || dayOfWeek}`)
    }
  }

  return segments.join(", ")
}

function getNextRuns(expression: string, count: number = 5): Date[] {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) return []

  const [minField, hourField, domField, monField, dowField] = parts
  const results: Date[] = []
  const now = new Date()
  const candidate = new Date(now)
  candidate.setSeconds(0)
  candidate.setMilliseconds(0)
  candidate.setMinutes(candidate.getMinutes() + 1)

  const maxIterations = 525600 // 1 year of minutes

  for (let i = 0; i < maxIterations && results.length < count; i++) {
    const min = candidate.getMinutes()
    const hr = candidate.getHours()
    const dom = candidate.getDate()
    const mon = candidate.getMonth() + 1
    const dow = candidate.getDay()

    if (
      matchField(minField, min, 0, 59) &&
      matchField(hourField, hr, 0, 23) &&
      matchField(domField, dom, 1, 31) &&
      matchField(monField, mon, 1, 12) &&
      matchField(dowField, dow, 0, 6)
    ) {
      results.push(new Date(candidate))
    }
    candidate.setMinutes(candidate.getMinutes() + 1)
  }

  return results
}

function matchField(field: string, value: number, min: number, max: number): boolean {
  if (field === "*") return true
  if (field.includes("/")) {
    const [base, stepStr] = field.split("/")
    const step = Number(stepStr)
    const start = base === "*" ? min : Number(base)
    if (isNaN(step) || step <= 0) return false
    return value >= start && (value - start) % step === 0
  }
  if (field.includes(",")) {
    return field.split(",").some((v) => Number(v) === value)
  }
  if (field.includes("-")) {
    const [s, e] = field.split("-").map(Number)
    return value >= s && value <= e
  }
  return Number(field) === value
}

// ─── Presets ───

const PRESETS = [
  { label: "Every minute", value: "* * * * *" },
  { label: "Every hour", value: "0 * * * *" },
  { label: "Every day midnight", value: "0 0 * * *" },
  { label: "Every Monday", value: "0 9 * * 1" },
  { label: "Every 5 min", value: "*/5 * * * *" },
  { label: "Every 15 min", value: "*/15 * * * *" },
  { label: "Weekdays 9am", value: "0 9 * * 1-5" },
  { label: "1st of month", value: "0 0 1 * *" },
]

// ─── Component ───

const FIELD_LABELS = [
  { label: "Minute", placeholder: "*", range: "0-59" },
  { label: "Hour", placeholder: "*", range: "0-23" },
  { label: "Day (Month)", placeholder: "*", range: "1-31" },
  { label: "Month", placeholder: "*", range: "1-12" },
  { label: "Day (Week)", placeholder: "*", range: "0-6" },
]

export default function CronPage() {
  const [fields, setFields] = useState(["*/5", "*", "*", "*", "*"])
  const [copied, setCopied] = useState(false)

  const expression = fields.join(" ")
  const description = useMemo(() => describeCron(expression), [expression])
  const nextRuns = useMemo(() => getNextRuns(expression, 5), [expression])

  const updateField = (index: number, value: string) => {
    const next = [...fields]
    next[index] = value
    setFields(next)
  }

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setFields(preset.value.split(" "))
  }

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(expression)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [expression])

  const reset = () => setFields(["*", "*", "*", "*", "*"])

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Clock className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Cron Builder</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Build and understand cron expressions visually
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Builder */}
        <div className="space-y-6">
          {/* Expression display */}
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Cron Expression
                </Label>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={handleCopy}>
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={reset} title="Reset">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <p className="text-3xl font-bold font-mono tracking-widest text-primary">
                {expression}
              </p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                📝 {description}
              </p>
            </CardContent>
          </Card>

          {/* Field Inputs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Fields</CardTitle>
              <CardDescription>
                Use * (any), */n (every n), n-m (range), n,m (list)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-3">
                {FIELD_LABELS.map((f, i) => (
                  <div key={f.label} className="space-y-1.5">
                    <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block text-center">
                      {f.label}
                    </Label>
                    <Input
                      className="font-mono text-center text-base h-11"
                      value={fields[i]}
                      placeholder={f.placeholder}
                      onChange={(e) => updateField(i, e.target.value)}
                    />
                    <span className="text-[9px] text-muted-foreground text-center block">
                      {f.range}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Presets */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Quick Presets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    variant={expression === p.value ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => applyPreset(p)}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next runs + Reference */}
        <div className="space-y-6">
          {/* Next Runs */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Next Executions</CardTitle>
              <CardDescription className="text-xs">Based on your current time</CardDescription>
            </CardHeader>
            <CardContent>
              {nextRuns.length > 0 ? (
                <ul className="space-y-2">
                  {nextRuns.map((date, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        {" "}
                        {date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No upcoming executions found (check expression)
                </p>
              )}
            </CardContent>
          </Card>

          {/* Syntax Reference */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Syntax Reference</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {[
                { symbol: "*", meaning: "Any value" },
                { symbol: "*/n", meaning: "Every n intervals" },
                { symbol: "n,m", meaning: "Values n and m" },
                { symbol: "n-m", meaning: "Range from n to m" },
                { symbol: "1-5", meaning: "Mon–Fri (day of week)" },
              ].map((row) => (
                <div key={row.symbol} className="flex items-center gap-3">
                  <code className="bg-muted px-2 py-0.5 rounded font-mono text-primary min-w-[3rem] text-center">
                    {row.symbol}
                  </code>
                  <span className="text-muted-foreground">{row.meaning}</span>
                </div>
              ))}

              <Separator className="my-3" />

              <p className="text-muted-foreground leading-relaxed">
                Format: <code className="font-mono text-foreground">min hour dom mon dow</code>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
