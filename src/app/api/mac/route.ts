import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mac = searchParams.get("mac")

  if (!mac) {
    return NextResponse.json({ error: "MAC address required" }, { status: 400 })
  }

  try {
    const res = await fetch(`https://api.macvendors.com/${encodeURIComponent(mac)}`, {
      headers: { "User-Agent": "PentesterSwissKnife/1.0" },
    })

    if (res.status === 404) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 })
    }

    if (!res.ok) {
      return NextResponse.json({ error: `API returned ${res.status}` }, { status: res.status })
    }

    const vendor = await res.text()
    return NextResponse.json({ vendor: vendor.trim() })
  } catch {
    return NextResponse.json({ error: "Failed to reach MAC vendor API" }, { status: 502 })
  }
}
