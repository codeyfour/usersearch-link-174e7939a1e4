"use client"

import { useState, useMemo, useCallback } from "react"
import { Fingerprint, Copy, Check } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface HashType {
  name: string
  hashcat: number
  john: string
  confidence: "Alta" | "Media" | "Baja"
  example: string
  alts?: string[]
}

interface HashPattern {
  regex: RegExp
  length?: number
  types: HashType[]
}

const PATTERNS: HashPattern[] = [
  {
    regex: /^[a-f0-9]{32}$/i,
    length: 32,
    types: [
      { name: "MD5", hashcat: 0, john: "raw-md5", confidence: "Media", example: "8743b52063cd84097a65d1633f5c74f5", alts: ["NTLM (hashcat -m 1000)", "MD4 (hashcat -m 900)", "LM (hashcat -m 3000)"] },
      { name: "NTLM", hashcat: 1000, john: "nt", confidence: "Baja", example: "b4b9b02e6f09a9bd760f388b67351e2b" },
      { name: "MD4", hashcat: 900, john: "raw-md4", confidence: "Baja", example: "c93d3bf7a7c4afe94b64e30c2ce39f4f" },
    ],
  },
  {
    regex: /^[a-f0-9]{40}$/i,
    length: 40,
    types: [
      { name: "SHA-1", hashcat: 100, john: "raw-sha1", confidence: "Media", example: "aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d", alts: ["MySQL5 (hashcat -m 300)", "RIPEMD-160 (hashcat -m 6000)"] },
      { name: "MySQL5", hashcat: 300, john: "mysql-sha1", confidence: "Baja", example: "aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d" },
      { name: "RIPEMD-160", hashcat: 6000, john: "ripemd-160", confidence: "Baja", example: "108f07b8382412612c048d07d13f814118445acd" },
    ],
  },
  {
    regex: /^[a-f0-9]{64}$/i,
    length: 64,
    types: [
      { name: "SHA-256", hashcat: 1400, john: "raw-sha256", confidence: "Media", example: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824", alts: ["Keccak-256 (hashcat -m 17800)", "HMAC-SHA256 (hashcat -m 1450)", "SHA3-256 (hashcat -m 17400)"] },
      { name: "SHA3-256", hashcat: 17400, john: "raw-sha3", confidence: "Baja", example: "a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a" },
      { name: "Keccak-256", hashcat: 17800, john: "raw-keccak-256", confidence: "Baja", example: "4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45" },
    ],
  },
  {
    regex: /^[a-f0-9]{96}$/i,
    length: 96,
    types: [
      { name: "SHA-384", hashcat: 10800, john: "raw-sha384", confidence: "Alta", example: "59e1748777448c69de6b800d7a33bbfb9ff1b463e44354c3553bcdb9c666fa90125a3c79f90397bdf5f6a13de828684f" },
    ],
  },
  {
    regex: /^[a-f0-9]{128}$/i,
    length: 128,
    types: [
      { name: "SHA-512", hashcat: 1700, john: "raw-sha512", confidence: "Media", example: "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e", alts: ["Whirlpool (hashcat -m 6100)", "SHA3-512 (hashcat -m 17600)"] },
      { name: "SHA3-512", hashcat: 17600, john: "raw-sha3-512", confidence: "Baja", example: "a69f73cca23a9ac5c8b567dc185a756e97c982164fe25859e0d1dcc1475c80a615b2123af1f5f94c11e3e9402c3ac558f500199d95b6d3e301758586281dcd26" },
      { name: "Whirlpool", hashcat: 6100, john: "whirlpool", confidence: "Baja", example: "19fa61d75522a4669b44e39c1d2e1726c530232130d407f89afee0964997f7a7" },
    ],
  },
  {
    regex: /^\$2[aby]?\$\d{1,2}\$.{53}$/,
    types: [
      { name: "bcrypt", hashcat: 3200, john: "bcrypt", confidence: "Alta", example: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy" },
    ],
  },
  {
    regex: /^\$6\$.+\$.{86}$/,
    types: [
      { name: "SHA-512 Crypt (Unix)", hashcat: 1800, john: "sha512crypt", confidence: "Alta", example: "$6$rounds=5000$saltsalt$hash..." },
    ],
  },
  {
    regex: /^\$5\$.+\$.{43}$/,
    types: [
      { name: "SHA-256 Crypt (Unix)", hashcat: 7400, john: "sha256crypt", confidence: "Alta", example: "$5$rounds=5000$saltsalt$hash..." },
    ],
  },
  {
    regex: /^\$1\$.{0,8}\$.{22}$/,
    types: [
      { name: "MD5 Crypt (Unix)", hashcat: 500, john: "md5crypt", confidence: "Alta", example: "$1$salt$hash" },
    ],
  },
  {
    regex: /^[a-f0-9]{16}$/i,
    length: 16,
    types: [
      { name: "MySQL 3.x", hashcat: 200, john: "mysql", confidence: "Media", example: "606717496665bcba" },
      { name: "Half MD5", hashcat: 5100, john: "raw-md5", confidence: "Baja", example: "8743b52063cd8409" },
      { name: "DES (Unix)", hashcat: 1500, john: "descrypt", confidence: "Baja", example: "48c/R8JAv757A" },
    ],
  },
  {
    regex: /^[a-f0-9]{56}$/i,
    length: 56,
    types: [
      { name: "SHA-224", hashcat: 1300, john: "raw-sha224", confidence: "Alta", example: "d14a028c2a3a2bc9476102bb288234c415a2b01f828ea62ac5b3e42f" },
    ],
  },
  {
    regex: /^\$apr1\$.{0,8}\$.{22}$/,
    types: [
      { name: "Apache APR1", hashcat: 1600, john: "md5apr1", confidence: "Alta", example: "$apr1$salt$hash" },
    ],
  },
  {
    regex: /^[a-f0-9]{32}:[a-f0-9]+$/i,
    types: [
      { name: "MD5 (Salted)", hashcat: 10, john: "raw-md5", confidence: "Media", example: "hash:salt", alts: ["md5($pass.$salt) -m 10", "md5($salt.$pass) -m 20"] },
    ],
  },
  {
    regex: /^[a-f0-9]{40}:[a-f0-9]+$/i,
    types: [
      { name: "SHA-1 (Salted)", hashcat: 110, john: "raw-sha1", confidence: "Media", example: "hash:salt", alts: ["sha1($pass.$salt) -m 110", "sha1($salt.$pass) -m 120"] },
    ],
  },
]

const CONFIDENCE_COLORS: Record<string, string> = {
  "Alta": "text-emerald-400 bg-emerald-500/15",
  "Media": "text-amber-400 bg-amber-500/15",
  "Baja": "text-rose-400 bg-rose-500/15",
}

const BADGE_COLORS = ["bg-amber-500/80", "bg-rose-500/80", "bg-sky-500/80", "bg-emerald-500/80", "bg-purple-500/80", "bg-orange-500/80"]

function CopyBtn({ text }: { text: string }) {
  const [c, setC] = useState(false)
  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text); setC(true); setTimeout(() => setC(false), 1500)
  }, [text])
  return (
    <button onClick={copy} className="p-1 rounded hover:bg-muted/80 text-muted-foreground hover:text-primary transition-colors cursor-pointer shrink-0" title="Copy">
      {c ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  )
}

export default function HashIdPage() {
  const [input, setInput] = useState("")

  const matches = useMemo(() => {
    const h = input.trim()
    if (!h) return []
    const results: HashType[] = []
    for (const pattern of PATTERNS) {
      if (pattern.regex.test(h)) {
        results.push(...pattern.types)
      }
    }
    return results
  }, [input])

  const charCount = input.trim().length

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Fingerprint className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Hash Identifier</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Paste a hash and we&apos;ll identify the type, with exact hashcat and john the ripper commands
      </p>

      {/* Input */}
      <Card className="mb-2">
        <CardContent className="p-5">
          <Input
            className="font-mono text-base h-12 text-center"
            placeholder="Paste a hash here…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </CardContent>
      </Card>
      {charCount > 0 && (
        <p className="text-xs text-muted-foreground text-center mb-6">{charCount} characters</p>
      )}

      {/* Results */}
      {matches.length > 0 && (
        <div className="space-y-4 mt-6">
          {matches.map((ht, idx) => (
            <Card key={ht.name + idx} className="overflow-hidden">
              <CardContent className="p-5 space-y-4">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white ${BADGE_COLORS[idx % BADGE_COLORS.length]}`}>
                    {ht.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{ht.name}</h3>
                    <span className="text-xs text-muted-foreground">Genérico</span>
                  </div>
                </div>

                {/* Commands */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-background border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Hashcat</span>
                      <CopyBtn text={`hashcat -m ${ht.hashcat} hash.txt wordlist.txt`} />
                    </div>
                    <code className="text-xs font-mono text-muted-foreground block">
                      hashcat -m {ht.hashcat} hash.txt wordlist.txt
                    </code>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">John The Ripper</span>
                      <CopyBtn text={`john --format=${ht.john} hash.txt --wordlist=wordlist.txt`} />
                    </div>
                    <code className="text-xs font-mono text-muted-foreground block">
                      john --format={ht.john} hash.txt --wordlist=wordlist.txt
                    </code>
                  </div>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
                  <span className="text-muted-foreground">
                    Hashcat mode: <span className="font-mono font-bold text-foreground">{ht.hashcat}</span>
                  </span>
                  <span className="text-muted-foreground">
                    Confianza:{" "}
                    <span className={`font-semibold px-1.5 py-0.5 rounded-full text-[10px] ${CONFIDENCE_COLORS[ht.confidence]}`}>
                      {ht.confidence}
                    </span>
                  </span>
                </div>

                {ht.alts && ht.alts.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    También podría ser: <span className="font-medium text-foreground">{ht.alts.join(", ")}</span>
                  </p>
                )}

                <p className="text-xs text-muted-foreground">
                  Ejemplo: <span className="font-mono text-foreground/70 break-all">{ht.example}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {input.trim() && matches.length === 0 && (
        <Card className="mt-6">
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            Hash type not recognized. Check the format and try again.
          </CardContent>
        </Card>
      )}

      {!input.trim() && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <p className="text-sm">Paste a hash above to identify it</p>
        </div>
      )}
    </div>
  )
}
