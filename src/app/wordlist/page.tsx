"use client"

import { useState, useCallback } from "react"
import { FileText, Copy, Check, Download, Trash2, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"

// ─── Mutation Functions ───

function leetSpeak(word: string): string[] {
  const map: Record<string, string[]> = {
    a: ["4", "@"], e: ["3"], i: ["1", "!"], o: ["0"], s: ["5", "$"], t: ["7"], l: ["1"], b: ["8"], g: ["9"],
  }
  const results = new Set<string>()
  // Single substitutions
  for (let i = 0; i < word.length; i++) {
    const ch = word[i].toLowerCase()
    if (map[ch]) {
      for (const rep of map[ch]) {
        results.add(word.slice(0, i) + rep + word.slice(i + 1))
      }
    }
  }
  // Full leet
  let full = word
  for (const [char, reps] of Object.entries(map)) {
    full = full.replace(new RegExp(char, "gi"), reps[0])
  }
  results.add(full)
  return [...results]
}

function capitalizations(word: string): string[] {
  return [
    word.toLowerCase(),
    word.toUpperCase(),
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    word.charAt(0).toLowerCase() + word.slice(1).toUpperCase(),
  ]
}

function numericSuffixes(word: string, suffixes: string[]): string[] {
  return suffixes.map((s) => word + s)
}

function specialSuffixes(word: string, chars: string[]): string[] {
  return chars.flatMap((c) => [word + c, c + word])
}

const DEFAULT_NUMS = ["0", "1", "12", "123", "1234", "01", "69", "007", "2024", "2025", "2026", "00", "99"]
const DEFAULT_SPECIALS = ["!", "@", "#", "$", ".", "_", "*", "!!", "123!", "@123"]

export default function WordlistPage() {
  const [words, setWords] = useState<string[]>(["password", "admin"])
  const [newWord, setNewWord] = useState("")
  const [useLeet, setUseLeet] = useState(true)
  const [useCaps, setUseCaps] = useState(true)
  const [useNums, setUseNums] = useState(true)
  const [useSpecials, setUseSpecials] = useState(true)
  const [useCombinations, setUseCombinations] = useState(false)
  const [copied, setCopied] = useState(false)

  const addWord = () => {
    const w = newWord.trim()
    if (w && !words.includes(w)) {
      setWords([...words, w])
      setNewWord("")
    }
  }

  const removeWord = (index: number) => {
    setWords(words.filter((_, i) => i !== index))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") addWord()
  }

  const generate = useCallback((): string[] => {
    const results = new Set<string>()

    for (const word of words) {
      results.add(word)

      const variants: string[] = [word]

      if (useCaps) {
        const caps = capitalizations(word)
        caps.forEach((c) => { results.add(c); variants.push(c) })
      }

      if (useLeet) {
        const leets = leetSpeak(word)
        leets.forEach((l) => { results.add(l); variants.push(l) })
        if (useCaps) {
          leets.forEach((l) => capitalizations(l).forEach((c) => results.add(c)))
        }
      }

      if (useNums) {
        variants.forEach((v) => numericSuffixes(v, DEFAULT_NUMS).forEach((n) => results.add(n)))
      }

      if (useSpecials) {
        variants.forEach((v) => specialSuffixes(v, DEFAULT_SPECIALS).forEach((s) => results.add(s)))
      }
    }

    if (useCombinations && words.length > 1) {
      for (let i = 0; i < words.length; i++) {
        for (let j = 0; j < words.length; j++) {
          if (i !== j) {
            const combo = words[i] + words[j]
            results.add(combo)
            results.add(words[i] + "_" + words[j])
            results.add(words[i] + "." + words[j])
            if (useNums) {
              DEFAULT_NUMS.slice(0, 5).forEach((n) => results.add(combo + n))
            }
          }
        }
      }
    }

    return [...results]
  }, [words, useLeet, useCaps, useNums, useSpecials, useCombinations])

  const wordlist = generate()

  const handleCopy = async () => {
    await navigator.clipboard.writeText(wordlist.join("\n"))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleDownload = () => {
    const blob = new Blob([wordlist.join("\n")], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "wordlist.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-5xl">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center">
          <FileText className="w-5 h-5 text-rose-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Wordlist Generator</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Generate custom wordlists with mutations: leet speak, capitalization, numeric suffixes, special characters
      </p>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Base Words */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Base Words</CardTitle>
              <CardDescription>Add words to generate mutations from</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a word…"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="h-9"
                />
                <Button size="sm" onClick={addWord} disabled={!newWord.trim()}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {words.map((w, i) => (
                  <div key={i} className="flex items-center gap-1 bg-muted px-2.5 py-1 rounded-md text-sm">
                    <span className="font-mono">{w}</span>
                    <button onClick={() => removeWord(i)} className="text-muted-foreground hover:text-red-400 transition-colors cursor-pointer p-0.5">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Mutations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mutations</CardTitle>
              <CardDescription>Select which transformations to apply</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Capitalizations", desc: "lower, UPPER, Title, tITLE", checked: useCaps, set: setUseCaps },
                { label: "Leet Speak", desc: "a→4, e→3, s→5, o→0…", checked: useLeet, set: setUseLeet },
                { label: "Numeric Suffixes", desc: "123, 2024, 01, 69…", checked: useNums, set: setUseNums },
                { label: "Special Characters", desc: "!, @, #, $, .…", checked: useSpecials, set: setUseSpecials },
                { label: "Combinations", desc: "word1+word2, word1_word2", checked: useCombinations, set: setUseCombinations },
              ].map((m) => (
                <label key={m.label} className="flex items-start gap-3 cursor-pointer select-none group">
                  <Checkbox checked={m.checked} onCheckedChange={(v) => m.set(!!v)} className="mt-0.5" />
                  <div>
                    <span className="text-sm font-medium group-hover:text-foreground transition-colors">{m.label}</span>
                    <span className="text-xs text-muted-foreground block">{m.desc}</span>
                  </div>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Output */}
        <div className="space-y-4">
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 text-center">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total Words</p>
              <p className="text-3xl font-bold font-mono text-primary">{wordlist.length.toLocaleString()}</p>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button className="flex-1" onClick={handleCopy} variant="outline" size="sm">
              {copied ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1.5" />}
              Copy All
            </Button>
            <Button className="flex-1" onClick={handleDownload} size="sm">
              <Download className="w-4 h-4 mr-1.5" />
              Download .txt
            </Button>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Preview (first 100)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-background border border-border rounded-md p-3 max-h-[400px] overflow-y-auto">
                <pre className="text-xs font-mono text-muted-foreground leading-relaxed">
                  {wordlist.slice(0, 100).join("\n")}
                  {wordlist.length > 100 && `\n… +${wordlist.length - 100} more`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
