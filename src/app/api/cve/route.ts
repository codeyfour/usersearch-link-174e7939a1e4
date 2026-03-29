import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id || !/^CVE-\d{4}-\d{4,}$/.test(id)) {
    return NextResponse.json({ error: "Invalid CVE ID" }, { status: 400 })
  }

  try {
    const res = await fetch(`https://cve.circl.lu/api/cve/${id}`, {
      headers: { "User-Agent": "PentesterSwissKnife/1.0" },
    })

    if (!res.ok) {
      return NextResponse.json({ error: `API returned ${res.status}` }, { status: res.status })
    }

    const raw = await res.json()

    // CVE 5.1 format — transform to a flat structure for the frontend
    const cveId = raw?.cveMetadata?.cveId || id
    const cna = raw?.containers?.cna
    const adp = raw?.containers?.adp

    // Get description
    const summary =
      cna?.descriptions?.[0]?.value || "No description available"

    // Get CVSS score from ADP metrics
    let cvss3: number | null = null
    let severity = ""
    if (adp && Array.isArray(adp)) {
      for (const a of adp) {
        if (a.metrics) {
          for (const m of a.metrics) {
            if (m.cvssV3_1) {
              cvss3 = m.cvssV3_1.baseScore
              severity = m.cvssV3_1.baseSeverity || ""
              break
            }
          }
        }
        if (cvss3 !== null) break
      }
    }

    // Get references
    const references: string[] = []
    if (cna?.references) {
      for (const ref of cna.references) {
        if (ref.url) references.push(ref.url)
      }
    }

    // Get affected products
    const vulnerableProducts: string[] = []
    if (cna?.affected) {
      for (const a of cna.affected) {
        const name = [a.vendor, a.product].filter(Boolean).join(" / ")
        if (name) vulnerableProducts.push(name)
      }
    }

    // Dates
    const published = raw?.cveMetadata?.datePublished || ""
    const modified = raw?.cveMetadata?.dateUpdated || ""

    return NextResponse.json({
      id: cveId,
      summary,
      cvss: null,
      cvss3,
      severity,
      Published: published,
      Modified: modified,
      references,
      vulnerable_product: vulnerableProducts,
    })
  } catch {
    return NextResponse.json({ error: "Failed to reach CVE API" }, { status: 502 })
  }
}
