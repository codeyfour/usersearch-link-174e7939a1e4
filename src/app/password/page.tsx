"use client"

import { useState, useMemo } from "react"
import { KeyRound, Eye, EyeOff, ShieldAlert, ShieldCheck, Shield } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function analyzePassword(pw: string) {
  if (!pw) return null

  const length = pw.length
  let charsetSize = 0
  const checks = {
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    digits: /[0-9]/.test(pw),
    special: /[^a-zA-Z0-9]/.test(pw),
    length8: length >= 8,
    length12: length >= 12,
    length16: length >= 16,
  }

  if (checks.lower) charsetSize += 26
  if (checks.upper) charsetSize += 26
  if (checks.digits) charsetSize += 10
  if (checks.special) charsetSize += 33

  const entropy = length * Math.log2(charsetSize || 1)

  // Penalties
  const penalties: string[] = []
  if (/^(.)\1+$/.test(pw)) penalties.push("All repeated characters")
  if (/^(012|123|234|345|456|567|678|789|abc|bcd|cde|def|efg|qwe|asd|zxc)/i.test(pw))
    penalties.push("Starts with a common sequence")
  if (/^(password|123456|qwerty|letmein|admin|welcome|monkey|dragon|master|login)/i.test(pw))
    penalties.push("Common password detected")
  if (length < 8) penalties.push("Too short (min 8 characters)")

  // Score 0-4
  let score = 0
  if (entropy >= 28) score = 1
  if (entropy >= 36) score = 2
  if (entropy >= 50) score = 3
  if (entropy >= 70) score = 4
  if (penalties.length > 0) score = Math.max(0, score - 1)

  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"]
  const colors = ["text-red-500", "text-orange-500", "text-amber-500", "text-emerald-500", "text-green-400"]
  const barColors = ["bg-red-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500", "bg-green-400"]
  const crackTimes = [
    "Instantly", "Minutes to hours", "Hours to days",
    "Months to years", "Centuries+"
  ]

  return {
    entropy: Math.round(entropy * 10) / 10,
    score,
    label: labels[score],
    color: colors[score],
    barColor: barColors[score],
    crackTime: crackTimes[score],
    charsetSize,
    length,
    checks,
    penalties,
  }
}

export default function PasswordPage() {
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const result = useMemo(() => analyzePassword(password), [password])

  const checkItems = result ? [
    { label: "Lowercase (a-z)", ok: result.checks.lower },
    { label: "Uppercase (A-Z)", ok: result.checks.upper },
    { label: "Numbers (0-9)", ok: result.checks.digits },
    { label: "Special chars (!@#…)", ok: result.checks.special },
    { label: "8+ characters", ok: result.checks.length8 },
    { label: "12+ characters", ok: result.checks.length12 },
    { label: "16+ characters", ok: result.checks.length16 },
  ] : []

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <KeyRound className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Password Checker</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Analyze password strength with entropy calculation — nothing leaves your browser
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Input + Strength */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Enter Password</CardTitle>
              <CardDescription>Your password is analyzed locally and never sent anywhere</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Input
                  type={showPw ? "text" : "password"}
                  className="font-mono text-base h-12 pr-12"
                  placeholder="Type a password…"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  onClick={() => setShowPw(!showPw)}
                  type="button"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {result && (
                <div className="mt-4 space-y-3">
                  {/* Strength bar */}
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-2 flex-1 rounded-full transition-colors ${
                          i <= result.score ? result.barColor : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${result.color}`}>
                      {result.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Crack time: <span className="font-medium text-foreground">{result.crackTime}</span>
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          {result && (
            <div className="grid grid-cols-3 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Entropy</p>
                  <p className={`text-2xl font-bold font-mono ${result.color}`}>{result.entropy}</p>
                  <p className="text-[10px] text-muted-foreground">bits</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Length</p>
                  <p className="text-2xl font-bold font-mono">{result.length}</p>
                  <p className="text-[10px] text-muted-foreground">chars</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Charset</p>
                  <p className="text-2xl font-bold font-mono">{result.charsetSize}</p>
                  <p className="text-[10px] text-muted-foreground">symbols</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Warnings */}
          {result && result.penalties.length > 0 && (
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardContent className="p-4 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-400 mb-1">Warnings</p>
                  <ul className="space-y-1">
                    {result.penalties.map((p, i) => (
                      <li key={i} className="text-xs text-muted-foreground">• {p}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Checklist */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-muted-foreground" />
                Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {password ? (
                checkItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      item.ok ? "bg-emerald-500/20" : "bg-muted"
                    }`}>
                      {item.ok ? (
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                      )}
                    </div>
                    <span className={`text-xs ${item.ok ? "text-foreground" : "text-muted-foreground"}`}>
                      {item.label}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground italic">Type a password to see checks</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">💡 Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p>• Use 12+ characters minimum</p>
              <p>• Mix upper, lower, numbers, symbols</p>
              <p>• Avoid dictionary words</p>
              <p>• Use a passphrase: <span className="font-mono text-foreground">correct-horse-battery-staple</span></p>
              <p>• Never reuse passwords</p>
              <p>• Use a password manager</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
