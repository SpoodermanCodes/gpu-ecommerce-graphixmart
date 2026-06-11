"use client"

import { useEffect, useState } from "react"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { formatPrice, formatDate, getPriceChange } from "@/lib/utils"
import { TrendingDown, TrendingUp, Minus } from "lucide-react"
import type { PricePoint } from "@/types"

interface PriceChartProps {
  productId: number
  currentPrice: number
}

export function PriceChart({ productId, currentPrice }: PriceChartProps) {
  const [history, setHistory] = useState<PricePoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/prices/${productId}`)
      .then((r) => r.json())
      .then((data) => setHistory(data))
      .finally(() => setLoading(false))
  }, [productId])

  const chartData = history.map((h) => ({
    date: formatDate(h.recordedAt),
    price: h.price,
  }))

  const { change, percentChange, direction } = getPriceChange(history)

  if (loading) {
    return <div className="h-48 animate-pulse rounded-lg bg-zinc-800" />
  }

  if (history.length < 2) {
    return (
      <div className="flex h-32 items-center justify-center rounded-lg border border-zinc-800 text-zinc-500 text-sm">
        Not enough price history yet — check back later
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div>
          <p className="text-xs text-zinc-500">Current Price</p>
          <p className="text-xl font-bold text-zinc-100">{formatPrice(currentPrice)}</p>
        </div>
        <div
          className={`flex items-center gap-1 text-sm font-medium ${
            direction === "down" ? "text-emerald-400" : direction === "up" ? "text-red-400" : "text-zinc-400"
          }`}
        >
          {direction === "down" ? (
            <TrendingDown className="size-4" />
          ) : direction === "up" ? (
            <TrendingUp className="size-4" />
          ) : (
            <Minus className="size-4" />
          )}
          {direction !== "stable" && (
            <span>
              {direction === "down" ? "-" : "+"}
              {formatPrice(Math.abs(change))} ({Math.abs(percentChange).toFixed(1)}%) since tracking started
            </span>
          )}
          {direction === "stable" && <span>Price stable</span>}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#71717a" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: "#71717a" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${v}`}
            width={60}
          />
          <Tooltip
            contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }}
            labelStyle={{ color: "#a1a1aa", fontSize: 12 }}
            formatter={(value: any) => [formatPrice(value as number), "Price"]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#7c3aed"
            strokeWidth={2}
            fill="url(#priceGrad)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
