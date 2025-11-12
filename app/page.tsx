"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { GameBoard } from "@/components/game-board"
import { GameInfo } from "@/components/game-info"
import { GameHistory } from "@/components/game-history"
import { RotateCcw, Info, User, Cpu } from "lucide-react"
import { GomokuAI } from "@/lib/gomoku-ai"

type Player = "black" | "white"
type Cell = Player | null
type GameMode = "pvp" | "pvc" // Player vs Player or Player vs Computer

export default function GomokuGame() {
  const BOARD_SIZE = 15
  const [board, setBoard] = useState<Cell[][]>(
    Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(null)),
  )
  const boardRef = useRef(board)
  const [currentPlayer, setCurrentPlayer] = useState<Player>("black")
  const [winner, setWinner] = useState<Player | "draw" | null>(null)
  const [moveHistory, setMoveHistory] = useState<{ row: number; col: number; player: Player }[]>([])
  const [showInfo, setShowInfo] = useState(false)
  const [gameMode, setGameMode] = useState<GameMode | null>(null)
  const [ai] = useState(() => new GomokuAI())
  const [isAIThinking, setIsAIThinking] = useState(false)

  // Keep boardRef in sync with board state
  useEffect(() => {
    boardRef.current = board
  }, [board])

  const checkWinner = (board: Cell[][], row: number, col: number, player: Player): boolean => {
    const directions = [
      [0, 1], // horizontal
      [1, 0], // vertical
      [1, 1], // diagonal \
      [1, -1], // diagonal /
    ]

    for (const [dx, dy] of directions) {
      let count = 1

      // Check positive direction
      for (let i = 1; i < 5; i++) {
        const newRow = row + dx * i
        const newCol = col + dy * i
        if (
          newRow >= 0 &&
          newRow < BOARD_SIZE &&
          newCol >= 0 &&
          newCol < BOARD_SIZE &&
          board[newRow][newCol] === player
        ) {
          count++
        } else {
          break
        }
      }

      // Check negative direction
      for (let i = 1; i < 5; i++) {
        const newRow = row - dx * i
        const newCol = col - dy * i
        if (
          newRow >= 0 &&
          newRow < BOARD_SIZE &&
          newCol >= 0 &&
          newCol < BOARD_SIZE &&
          board[newRow][newCol] === player
        ) {
          count++
        } else {
          break
        }
      }

      if (count >= 5) {
        return true
      }
    }

    return false
  }

  const handleMove = useCallback((row: number, col: number) => {
    if (board[row][col] || winner) return

    const newBoard = board.map((r) => [...r])
    newBoard[row][col] = currentPlayer

    setBoard(newBoard)
    setMoveHistory((prev) => [...prev, { row, col, player: currentPlayer }])

    if (checkWinner(newBoard, row, col, currentPlayer)) {
      setWinner(currentPlayer)
    } else if (moveHistory.length + 1 === BOARD_SIZE * BOARD_SIZE) {
      setWinner("draw")
    } else {
      setCurrentPlayer(currentPlayer === "black" ? "white" : "black")
    }
  }, [board, winner, currentPlayer, moveHistory.length])

  useEffect(() => {
    console.log('=== useEffect Debug ===')
    console.log('gameMode:', gameMode)
    console.log('currentPlayer:', currentPlayer)
    console.log('winner:', winner)
    console.log('isAIThinking:', isAIThinking)
    console.log('Should trigger AI?', gameMode === "pvc" && currentPlayer === "white" && !winner && !isAIThinking)
    
    if (gameMode === "pvc" && currentPlayer === "white" && !winner && !isAIThinking) {
      console.log('🤖 AI SHOULD MOVE - Setting isAIThinking to true')
      setIsAIThinking(true)
      
      const timer = setTimeout(() => {
        console.log('🕐 Timer executed - Getting AI move...')
        console.log('Board state:', boardRef.current)
        
        const aiMove = ai.getBestMove(boardRef.current, "white")
        console.log('🎯 AI move result:', aiMove)
        
        if (aiMove) {
          console.log('✅ Making AI move:', aiMove)
          // Make the move directly instead of calling handleMove to avoid dependency issues
          const newBoard = boardRef.current.map((r) => [...r])
          newBoard[aiMove.row][aiMove.col] = "white"
          
          setBoard(newBoard)
          
          // Use functional update to avoid dependency issues
          setMoveHistory((currentHistory) => {
            const newMoveHistory = [...currentHistory, { row: aiMove.row, col: aiMove.col, player: "white" as Player }]
            
            if (checkWinner(newBoard, aiMove.row, aiMove.col, "white")) {
              console.log('🏆 AI wins!')
              setWinner("white")
            } else if (newMoveHistory.length === BOARD_SIZE * BOARD_SIZE) {
              console.log('🤝 Draw!')
              setWinner("draw")
            } else {
              console.log('➡️ Switching to player turn')
              setCurrentPlayer("black")
            }
            
            return newMoveHistory
          })
        } else {
          console.log('❌ No AI move found!')
        }
        
        console.log('🏁 Setting isAIThinking to false')
        setIsAIThinking(false)
      }, 300)

      return () => {
        console.log('🧹 Cleanup timer')
        clearTimeout(timer)
      }
    }
  }, [currentPlayer, gameMode, winner, ai])

  const handleCellClick = (row: number, col: number) => {
    if (gameMode === "pvc" && (currentPlayer === "white" || isAIThinking)) return
    handleMove(row, col)
  }

  const resetGame = () => {
    setBoard(
      Array(BOARD_SIZE)
        .fill(null)
        .map(() => Array(BOARD_SIZE).fill(null)),
    )
    setCurrentPlayer("black")
    setWinner(null)
    setMoveHistory([])
    setGameMode(null)
    setIsAIThinking(false)
  }

  const startGame = (mode: GameMode) => {
    setGameMode(mode)
  }

  const undoMove = () => {
    if (moveHistory.length === 0 || winner) return

    const movesToUndo = gameMode === "pvc" ? 2 : 1
    const actualUndo = Math.min(movesToUndo, moveHistory.length)

    const newBoard = board.map((r) => [...r])
    for (let i = 0; i < actualUndo; i++) {
      const moveToUndo = moveHistory[moveHistory.length - 1 - i]
      newBoard[moveToUndo.row][moveToUndo.col] = null
    }

    setBoard(newBoard)
    setMoveHistory(moveHistory.slice(0, -actualUndo))

    // Always return to black's turn (player) after undo in PvC mode
    if (gameMode === "pvc") {
      setCurrentPlayer("black")
    } else {
      const lastPlayer = moveHistory[moveHistory.length - actualUndo]?.player || "white"
      setCurrentPlayer(lastPlayer === "black" ? "white" : "black")
    }
  }

  if (gameMode === null) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl text-center space-y-8">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-3 text-balance">Gomoku</h1>
            <p className="text-muted-foreground text-lg md:text-xl">Five in a Row - Strategic Board Game</p>
          </div>

          <Card className="p-8 bg-card/50 backdrop-blur border-border/50">
            <h2 className="text-2xl font-bold text-foreground mb-6">Choose Game Mode</h2>
            <div className="grid gap-4">
              <Button onClick={() => startGame("pvp")} size="lg" className="h-20 text-lg" variant="outline">
                <User className="mr-3 h-6 w-6" />
                <div className="text-left">
                  <div className="font-bold">Player vs Player</div>
                  <div className="text-sm text-muted-foreground">Play with a friend</div>
                </div>
              </Button>

              <Button onClick={() => startGame("pvc")} size="lg" className="h-20 text-lg" variant="default">
                <Cpu className="mr-3 h-6 w-6" />
                <div className="text-left">
                  <div className="font-bold">Player vs Computer</div>
                  <div className="text-sm opacity-90">Challenge the AI</div>
                </div>
              </Button>
            </div>
          </Card>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-3 text-balance">Gomoku</h1>
          <p className="text-muted-foreground text-lg md:text-xl">
            {gameMode === "pvp" ? "Player vs Player" : "Player vs Computer"}
          </p>
        </div>

        {/* Game Container */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-start">
          {/* Left Panel - Game Info */}
          <div className="flex flex-col gap-4 order-2 lg:order-1">
            <GameInfo
              currentPlayer={currentPlayer}
              winner={winner}
              moveCount={moveHistory.length}
              isAIThinking={isAIThinking}
              gameMode={gameMode}
            />

            <Card className="p-4 bg-card/50 backdrop-blur border-border/50">
              <div className="flex flex-col gap-3">
                <Button onClick={resetGame} variant="outline" className="w-full bg-transparent" size="lg">
                  <RotateCcw className="mr-2 h-5 w-5" />
                  New Game
                </Button>

                <Button
                  onClick={undoMove}
                  variant="outline"
                  className="w-full bg-transparent"
                  size="lg"
                  disabled={moveHistory.length === 0 || winner !== null || isAIThinking}
                >
                  Undo Move
                </Button>

                <Button onClick={() => setShowInfo(!showInfo)} variant="secondary" className="w-full" size="lg">
                  <Info className="mr-2 h-5 w-5" />
                  {showInfo ? "Hide" : "Show"} Rules
                </Button>
              </div>
            </Card>

            {showInfo && (
              <Card className="p-4 bg-card/50 backdrop-blur border-border/50">
                <h3 className="font-semibold text-foreground mb-3">How to Play</h3>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Players take turns placing stones</li>
                  <li>• Black plays first</li>
                  <li>• Get 5 in a row to win</li>
                  <li>• Horizontal, vertical, or diagonal</li>
                  <li>• No undo after game ends</li>
                  {gameMode === "pvc" && <li>• You play as Black vs the AI</li>}
                </ul>
              </Card>
            )}
          </div>

          {/* Center - Game Board */}
          <div className="order-1 lg:order-2 flex justify-center">
            <GameBoard
              board={board}
              onCellClick={handleCellClick}
              lastMove={moveHistory[moveHistory.length - 1]}
              disabled={isAIThinking}
            />
          </div>

          {/* Right Panel - Move History */}
          <div className="order-3">
            <GameHistory moves={moveHistory} />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>Built with Next.js • PWA Ready</p>
        </div>
      </div>
    </main>
  )
}
