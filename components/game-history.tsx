import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Circle } from "lucide-react"
import { cn } from "@/lib/utils"

type Player = "black" | "white"

interface GameHistoryProps {
  moves: { row: number; col: number; player: Player }[]
}

export function GameHistory({ moves }: GameHistoryProps) {
  // Convert moves to readable format
  const formatMove = (row: number, col: number) => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    return `${letters[col]}${row + 1}`
  }

  return (
    <Card className="p-4 bg-card/50 backdrop-blur border-border/50 h-[500px] flex flex-col">
      <h3 className="font-semibold text-foreground mb-3">Move History</h3>

      <ScrollArea className="flex-1">
        {moves.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No moves yet</p>
        ) : (
          <div className="space-y-2 pr-4">
            {moves.map((move, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-2 rounded-md bg-accent/20 hover:bg-accent/30 transition-colors"
              >
                <span className="text-sm font-medium text-muted-foreground w-8">{index + 1}.</span>
                <Circle
                  className={cn(
                    "w-4 h-4 flex-shrink-0",
                    move.player === "black" && "fill-foreground text-foreground",
                    move.player === "white" && "fill-background text-foreground",
                  )}
                />
                <span className="text-sm font-semibold text-foreground">{formatMove(move.row, move.col)}</span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {move.player === "black" ? "Black" : "White"}
                </span>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </Card>
  )
}
