"use client"

import { useState } from "react"
import { Layers, ChevronDown, ChevronUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface OsiLayer {
  number: number
  name: string
  aka: string
  description: string
  functions: string[]
  protocols: string[]
  pdu: string
  devices: string[]
  color: string
  colorBg: string
}

const OSI_LAYERS: OsiLayer[] = [
  {
    number: 7,
    name: "Application",
    aka: "User Interface",
    description: "Provides network services directly to end-user applications. This is the closest layer to the end user and interacts with software applications that implement a communicating component.",
    functions: ["Resource sharing", "Remote file access", "Network management", "Email services", "Directory services"],
    protocols: ["HTTP", "HTTPS", "FTP", "SMTP", "DNS", "SNMP", "Telnet", "SSH", "POP3", "IMAP", "DHCP", "LDAP"],
    pdu: "Data",
    devices: ["Firewalls (L7)", "Load Balancers", "Proxy Servers"],
    color: "text-red-400",
    colorBg: "bg-red-500/10 border-red-500/30 hover:bg-red-500/15",
  },
  {
    number: 6,
    name: "Presentation",
    aka: "Translation",
    description: "Translates data between the application layer and the network format. Handles data encryption, decryption, compression, and format conversion.",
    functions: ["Data encryption/decryption", "Data compression", "Character encoding (ASCII, UTF-8)", "Data format translation", "Serialization"],
    protocols: ["SSL/TLS", "JPEG", "GIF", "PNG", "MPEG", "ASCII", "MIME"],
    pdu: "Data",
    devices: ["Encryption appliances"],
    color: "text-orange-400",
    colorBg: "bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/15",
  },
  {
    number: 5,
    name: "Session",
    aka: "Session Manager",
    description: "Establishes, manages, and terminates connections (sessions) between applications. Provides synchronization and dialog control between communicating systems.",
    functions: ["Session establishment", "Session maintenance", "Session termination", "Synchronization", "Dialog control (half/full duplex)"],
    protocols: ["NetBIOS", "RPC", "PPTP", "SAP", "SDP", "NFS"],
    pdu: "Data",
    devices: ["Gateways"],
    color: "text-yellow-400",
    colorBg: "bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/15",
  },
  {
    number: 4,
    name: "Transport",
    aka: "End-to-End",
    description: "Provides reliable data transfer between end systems. Handles segmentation, flow control, error detection, and connection management (TCP) or fast, connectionless delivery (UDP).",
    functions: ["Segmentation & reassembly", "Flow control", "Error detection & correction", "Connection-oriented (TCP)", "Connectionless (UDP)", "Port addressing"],
    protocols: ["TCP", "UDP", "SCTP", "DCCP", "QUIC"],
    pdu: "Segment / Datagram",
    devices: ["Firewalls (L4)", "Load Balancers"],
    color: "text-green-400",
    colorBg: "bg-green-500/10 border-green-500/30 hover:bg-green-500/15",
  },
  {
    number: 3,
    name: "Network",
    aka: "Routing",
    description: "Handles logical addressing and routing of data packets between different networks. Determines the best path for data to travel from source to destination.",
    functions: ["Logical addressing (IP)", "Routing", "Packet forwarding", "Fragmentation", "Path determination", "Traffic control"],
    protocols: ["IP (IPv4/IPv6)", "ICMP", "IGMP", "IPSec", "OSPF", "BGP", "RIP", "ARP"],
    pdu: "Packet",
    devices: ["Routers", "L3 Switches", "Firewalls"],
    color: "text-cyan-400",
    colorBg: "bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/15",
  },
  {
    number: 2,
    name: "Data Link",
    aka: "Framing",
    description: "Provides node-to-node data transfer and handles error detection from the physical layer. Divided into two sublayers: LLC (Logical Link Control) and MAC (Media Access Control).",
    functions: ["Frame creation", "MAC addressing", "Error detection (CRC)", "Flow control", "Media access control", "LLC & MAC sublayers"],
    protocols: ["Ethernet", "Wi-Fi (802.11)", "PPP", "HDLC", "Frame Relay", "ARP", "STP", "VLAN (802.1Q)"],
    pdu: "Frame",
    devices: ["Switches (L2)", "Bridges", "NICs", "Wireless APs"],
    color: "text-blue-400",
    colorBg: "bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/15",
  },
  {
    number: 1,
    name: "Physical",
    aka: "Hardware",
    description: "Deals with the physical connection between devices. Defines the electrical, optical, and mechanical specifications for activating, maintaining, and deactivating physical links.",
    functions: ["Bit-level transmission", "Physical topology", "Signal encoding", "Transmission mode (simplex/duplex)", "Cable & connector specs", "Bit rate control"],
    protocols: ["Ethernet (physical)", "USB", "Bluetooth", "DSL", "ISDN", "RS-232", "802.11 (physical)"],
    pdu: "Bit",
    devices: ["Hubs", "Repeaters", "Cables", "Modems", "Patch Panels"],
    color: "text-violet-400",
    colorBg: "bg-violet-500/10 border-violet-500/30 hover:bg-violet-500/15",
  },
]

export default function OsiModelPage() {
  const [expandedLayer, setExpandedLayer] = useState<number | null>(7)

  const toggleLayer = (layerNum: number) => {
    setExpandedLayer(expandedLayer === layerNum ? null : layerNum)
  }

  return (
    <div className="flex-1 p-6 lg:p-10 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Layers className="w-5 h-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">OSI Model Explorer</h1>
      </div>
      <p className="text-muted-foreground text-sm mb-8 ml-[52px]">
        Interactive reference for the 7 layers of the OSI networking model
      </p>

      {/* Layer Stack */}
      <div className="space-y-2">
        {OSI_LAYERS.map((layer) => {
          const isExpanded = expandedLayer === layer.number
          return (
            <Card
              key={layer.number}
              className={cn(
                "transition-all duration-200 cursor-pointer border",
                layer.colorBg,
                isExpanded && "ring-1 ring-offset-1 ring-offset-background"
              )}
              style={isExpanded ? { borderColor: `var(--tw-ring-color, currentColor)` } : undefined}
            >
              {/* Header Row */}
              <button
                onClick={() => toggleLayer(layer.number)}
                className="w-full flex items-center gap-4 p-4 text-left cursor-pointer"
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold shrink-0",
                  layer.color, "bg-background/50"
                )}>
                  {layer.number}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={cn("font-bold text-base", layer.color)}>
                      {layer.name}
                    </h3>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                      — {layer.aka}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      PDU: <span className="font-mono font-medium text-foreground">{layer.pdu}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {layer.protocols.slice(0, 4).join(" · ")}
                      {layer.protocols.length > 4 && ` +${layer.protocols.length - 4}`}
                    </span>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                )}
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <CardContent className="px-4 pb-5 pt-0 space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed pl-14">
                    {layer.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pl-14">
                    {/* Functions */}
                    <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Key Functions
                      </h4>
                      <ul className="space-y-1">
                        {layer.functions.map((fn) => (
                          <li key={fn} className="text-xs text-muted-foreground flex items-start gap-1.5">
                            <span className={cn("mt-1.5 w-1 h-1 rounded-full shrink-0", layer.color.replace("text-", "bg-"))} />
                            {fn}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Protocols */}
                    <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Protocols
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {layer.protocols.map((proto) => (
                          <span
                            key={proto}
                            className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                          >
                            {proto}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Devices */}
                    <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Devices
                      </h4>
                      <ul className="space-y-1">
                        {layer.devices.map((dev) => (
                          <li key={dev} className="text-xs text-muted-foreground">
                            {dev}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {/* Mnemonic */}
      <Card className="mt-6">
        <CardContent className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            💡 Mnemonic (top → bottom)
          </h3>
          <p className="text-sm font-medium">
            <span className="text-red-400">A</span>ll{" "}
            <span className="text-orange-400">P</span>eople{" "}
            <span className="text-yellow-400">S</span>eem{" "}
            <span className="text-green-400">T</span>o{" "}
            <span className="text-cyan-400">N</span>eed{" "}
            <span className="text-blue-400">D</span>ata{" "}
            <span className="text-violet-400">P</span>rocessing
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Application · Presentation · Session · Transport · Network · Data Link · Physical
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
