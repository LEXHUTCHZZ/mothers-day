"use client"

import { useMemo } from "react"

// Simple deterministic QR-like pattern generator from a string
function generateQRMatrix(data: string, size: number = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )

  // Finder patterns (top-left, top-right, bottom-left)
  const drawFinder = (x: number, y: number) => {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const nx = x + i
        const ny = y + j
        if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue
        const isOuter = i === -1 || i === 7 || j === -1 || j === 7
        const isInner = i >= 1 && i <= 5 && j >= 1 && j <= 5
        const isCore = i >= 2 && i <= 4 && j >= 2 && j <= 4
        matrix[ny][nx] = !isOuter && (isCore || !isInner)
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(size - 7, 0)
  drawFinder(0, size - 7)

  // Generate data pattern from the string hash
  let hash = 0
  for (let i = 0; i < data.length; i++) {
    hash = ((hash << 5) - hash + data.charCodeAt(i)) | 0
  }

  // Fill data areas with deterministic pattern
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Skip finder pattern areas
      const inFinder =
        (x < 8 && y < 8) ||
        (x >= size - 8 && y < 8) ||
        (x < 8 && y >= size - 8)
      if (inFinder) continue

      // Deterministic bit from hash + position
      const bit = ((hash * (x * size + y + 1) * 31) >>> 0) % 3
      matrix[y][x] = bit === 0 || bit === 1
    }
  }

  return matrix
}

interface QRCodeProps {
  data: string
  size?: number
  className?: string
  showLabel?: boolean
}

export function QRCode({ data, size = 180, className = "", showLabel = true }: QRCodeProps) {
  const matrix = useMemo(() => generateQRMatrix(data), [data])
  const cellSize = size / matrix.length

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div
        className="bg-card p-3 rounded-xl border border-border shadow-sm"
        style={{ width: size + 24, height: size + 24 }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${matrix.length} ${matrix.length}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width={matrix.length} height={matrix.length} fill="white" />
          {matrix.map((row, y) =>
            row.map((cell, x) =>
              cell ? (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={1}
                  height={1}
                  fill="var(--foreground)"
                  rx={0.1}
                />
              ) : null
            )
          )}
          {/* Center logo */}
          <rect
            x={matrix.length / 2 - 2.5}
            y={matrix.length / 2 - 2.5}
            width={5}
            height={5}
            rx={0.5}
            fill="var(--primary)"
          />
          <text
            x={matrix.length / 2}
            y={matrix.length / 2 + 1.2}
            textAnchor="middle"
            fill="white"
            fontSize="3"
            fontWeight="bold"
            fontFamily="serif"
          >
            P&B
          </text>
        </svg>
      </div>
      {showLabel && (
        <div className="text-center">
          <p className="font-mono text-lg font-bold tracking-[0.3em] text-foreground">{data}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Scan or enter code to verify booking</p>
        </div>
      )}
    </div>
  )
}
