import { Card } from "@/components/ui/card"
import { Trophy, Circle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

type Player = "black" | "white"
type GameMode = "pvp" | "pvc"

interface GameInfoProps {
  currentPlayer: Player
  winner: Player | "draw" | null
  moveCount: number
  isAIThinking?: boolean
  gameMode?: GameMode
}

export function GameInfo({ currentPlayer, winner, moveCount, isAIThinking, gameMode }: GameInfoProps) {
  return (
    <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
      <div className="space-y-4">
        {/* Current Turn or Winner */}
        {winner ? (
          <div className="text-center space-y-2">
            <Trophy className="w-12 h-12 mx-auto text-primary animate-in zoom-in-50 duration-500" />
            <h2 className="text-2xl font-bold text-foreground">
              {winner === "draw" ? "It's a Draw!" : `${winner === "black" ? "Black" : "White"} Wins!`}
            </h2>
            {gameMode === "pvc" && winner !== "draw" && (
              <p className="text-sm text-muted-foreground">{winner === "black" ? "You win!" : "AI wins!"}</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground text-center">Current Turn</h3>
            {isAIThinking ? (
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="text-2xl font-bold text-foreground">AI Thinking...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full transition-all duration-300",
                    currentPlayer === "black" && "bg-foreground",
                    currentPlayer === "white" && "bg-background border-2 border-foreground/20",
                  )}
                />
                <span className="text-2xl font-bold text-foreground">
                  {gameMode === "pvc"
                    ? currentPlayer === "black"
                      ? "Your Turn"
                      : "AI Turn"
                    : currentPlayer === "black"
                      ? "Black"
                      : "White"}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Game Stats */}
        <div className="pt-4 border-t border-border/50 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Moves</span>
            <span className="font-semibold text-foreground">{moveCount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Next</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                {winner
                  ? "Game Over"
                  : isAIThinking
                    ? "AI"
                    : gameMode === "pvc"
                      ? currentPlayer === "black"
                        ? "You"
                        : "AI"
                      : currentPlayer === "black"
                        ? "Black"
                        : "White"}
              </span>
              {!winner && !isAIThinking && (
                <Circle
                  className={cn(
                    "w-4 h-4",
                    currentPlayer === "black" && "fill-foreground text-foreground",
                    currentPlayer === "white" && "fill-background text-foreground",
                  )}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
