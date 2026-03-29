import { Construction } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface ComingSoonProps {
  title: string
  description: string
}

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-8 grid-bg">
      <Card className="max-w-md w-full border-dashed border-2 border-primary/20 bg-card/50 glow-green">
        <CardContent className="flex flex-col items-center justify-center py-16 px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 animate-float">
            <Construction className="w-8 h-8 text-primary animate-glow-pulse" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-glow-subtle">{title}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {description}
          </p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" />
            <span className="text-[10px] font-mono text-primary/60 uppercase tracking-widest">
              Under Construction
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
