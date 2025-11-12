"use client"

import { cn } from "@/lib/utils"

type Player = "black" | "white"
type Cell = Player | null

interface GameBoardProps {
  board: Cell[][]
  onCellClick: (row: number, col: number) => void
  lastMove?: { row: number; col: number; player: Player }
  disabled?: boolean
}

export function GameBoard({ board, onCellClick, lastMove, disabled }: GameBoardProps) {
  const BOARD_SIZE = board.length

  return (
    <div className="relative inline-block">
      {/* Board Background */}
      <div
        className="bg-accent/30 p-2 md:p-4 rounded-lg border border-border/50 backdrop-blur shadow-2xl"
        style={{
          background: "linear-gradient(135deg, hsl(var(--accent)) 0%, hsl(var(--card)) 100%)",
        }}
      >
        {/* Grid Lines */}
        <div
          className="relative"
          style={{
            width: `${BOARD_SIZE * 32}px`,
            height: `${BOARD_SIZE * 32}px`,
          }}
        >
          {/* Horizontal lines */}
          {Array.from({ length: BOARD_SIZE }).map((_, i) => (
            <div
              key={`h-${i}`}
              className="absolute w-full border-t border-border/40"
              style={{ top: `${i * 32 + 16}px` }}
            />
          ))}
          {/* Vertical lines */}
          {Array.from({ length: BOARD_SIZE }).map((_, i) => (
            <div
              key={`v-${i}`}
              className="absolute h-full border-l border-border/40"
              style={{ left: `${i * 32 + 16}px` }}
            />
          ))}

          {/* Star points (standard Gomoku board markers) */}
          {[3, 7, 11].map((row) =>
            [3, 7, 11].map((col) => (
              <div
                key={`star-${row}-${col}`}
                className="absolute w-2 h-2 bg-border/60 rounded-full"
                style={{
                  top: `${row * 32 + 12}px`,
                  left: `${col * 32 + 12}px`,
                }}
              />
            )),
          )}

          {/* Cells */}
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isLastMove = lastMove?.row === rowIndex && lastMove?.col === colIndex

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => onCellClick(rowIndex, colIndex)}
                  className={cn(
                    "absolute w-8 h-8 -ml-4 -mt-4 rounded-full transition-all duration-200",
                    "hover:bg-accent/20 focus:outline-none focus:ring-2 focus:ring-ring/50",
                    cell && "cursor-default hover:bg-transparent",
                    disabled && "cursor-not-allowed opacity-50",
                  )}
                  style={{
                    top: `${rowIndex * 32 + 16}px`,
                    left: `${colIndex * 32 + 16}px`,
                  }}
                  disabled={!!cell || disabled}
                >
                  {cell && (
                    <div
                      className={cn(
                        "w-full h-full rounded-full shadow-lg transition-all duration-300",
                        "animate-in zoom-in-50",
                        cell === "black" && "bg-foreground",
                        cell === "white" && "bg-background border-2 border-foreground/20",
                        isLastMove && "ring-4 ring-primary/50",
                      )}
                    />
                  )}
                </button>
              )
            }),
          )}
        </div>
      </div>
    </div>
  )
}
