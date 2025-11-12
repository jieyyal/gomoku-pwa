type Player = "black" | "white"
type Cell = Player | null

export class GomokuAI {
  private readonly BOARD_SIZE = 15

  private readonly SCORES = {
    FIVE: 100000,
    FOUR: 10000,
    BLOCKED_FOUR: 1000,
    THREE: 500,
    BLOCKED_THREE: 100,
    TWO: 50,
  }

  private countPattern(board: Cell[][], row: number, col: number, dx: number, dy: number, player: Player): number {
    let count = 0
    let r = row
    let c = col

    // Count in positive direction
    while (r >= 0 && r < this.BOARD_SIZE && c >= 0 && c < this.BOARD_SIZE && board[r][c] === player) {
      count++
      r += dx
      c += dy
    }

    // Count in negative direction
    r = row - dx
    c = col - dy
    while (r >= 0 && r < this.BOARD_SIZE && c >= 0 && c < this.BOARD_SIZE && board[r][c] === player) {
      count++
      r -= dx
      c -= dy
    }

    return count
  }

  private evaluateMove(board: Cell[][], row: number, col: number, player: Player): number {
    const directions = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ]

    let maxScore = 0

    for (const [dx, dy] of directions) {
      const count = this.countPattern(board, row, col, dx, dy, player)

      if (count >= 5) maxScore = Math.max(maxScore, this.SCORES.FIVE)
      else if (count === 4) maxScore = Math.max(maxScore, this.SCORES.FOUR)
      else if (count === 3) maxScore = Math.max(maxScore, this.SCORES.THREE)
      else if (count === 2) maxScore = Math.max(maxScore, this.SCORES.TWO)
    }

    return maxScore
  }

  public getBestMove(board: Cell[][], player: Player): { row: number; col: number } | null {
    console.log('🤖 AI getBestMove called for player:', player)
    console.log('📋 Board state:')
    console.log(board.map(row => row.map(cell => cell || '.').join(' ')).join('\n'))
    
    const opponent: Player = player === "black" ? "white" : "black"

    let hasMove = false
    for (let row = 0; row < this.BOARD_SIZE && !hasMove; row++) {
      for (let col = 0; col < this.BOARD_SIZE && !hasMove; col++) {
        if (board[row][col] !== null) hasMove = true
      }
    }
    
    console.log('📊 Board has existing moves:', hasMove)
    
    if (!hasMove) {
      console.log('🎯 No moves found, returning center position')
      return { row: Math.floor(this.BOARD_SIZE / 2), col: Math.floor(this.BOARD_SIZE / 2) }
    }

    const candidates = new Set<string>()
    for (let row = 0; row < this.BOARD_SIZE; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        if (board[row][col] !== null) {
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const newRow = row + dr
              const newCol = col + dc
              if (
                newRow >= 0 &&
                newRow < this.BOARD_SIZE &&
                newCol >= 0 &&
                newCol < this.BOARD_SIZE &&
                board[newRow][newCol] === null
              ) {
                candidates.add(`${newRow},${newCol}`)
              }
            }
          }
        }
      }
    }

    console.log('🎲 Found candidates:', candidates.size)
    if (candidates.size > 0) {
      console.log('🎪 Sample candidates:', Array.from(candidates).slice(0, 5))
    }

    let bestScore = -1
    let bestMoves: { row: number; col: number }[] = []

    for (const pos of candidates) {
      const [row, col] = pos.split(",").map(Number)

      // Test offensive move
      board[row][col] = player
      const attackScore = this.evaluateMove(board, row, col, player)
      board[row][col] = null

      // Test defensive move
      board[row][col] = opponent
      const defenseScore = this.evaluateMove(board, row, col, opponent)
      board[row][col] = null

      const totalScore = Math.max(attackScore, defenseScore * 0.95)

      if (totalScore > bestScore) {
        bestScore = totalScore
        bestMoves = [{ row, col }]
      } else if (totalScore === bestScore) {
        bestMoves.push({ row, col })
      }
    }

    if (bestMoves.length === 0) {
      console.log('❌ No best moves found!')
      return null
    }

    const selectedMove = bestMoves[Math.floor(Math.random() * bestMoves.length)]
    console.log('✅ AI selected move:', selectedMove, 'from', bestMoves.length, 'best options')
    return selectedMove
  }
}
