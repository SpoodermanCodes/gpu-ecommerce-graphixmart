"use client"

import { useEffect, useState } from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { formatPrice, formatDate } from "@/lib/utils"
import type { PricePoint, Product } from "@/types"

interface CompareChartProps {
  products: Product[]
}

const LINE_COLORS = ["#7c3aed", "#f97316", "#06b6d4", "#84cc16"]

export function CompareChart({ products }: CompareChartProps) {
  const [histories, setHistories] = useState<Record<number, PricePoint[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!products.length) return

    Promise.all(
      products.map((p) => fetch(`/api/prices/${p.id}`).then((r) => r.json()).then((data) => ({ id: p.id, data })))
    ).then((results) => {
      const map: Record<number, PricePoint[]> = {}
      results.forEach(({ id, data }) => (map[id] = data))
      setHistories(map)
      setLoading(false)
    })
  }, [products])

  // merge all dates into a single timeline
  const allDates = [
    ...new Set(
      Object.values(histories)
        .flat()
        .map((h) => formatDate(h.recordedAt))
    ),
  ].sort()

  const chartData = allDates.map((date) => {
    const entry: Record<string, any> = { date }
    products.forEach((p) => {
      const point = histories[p.id]?.find((h) => formatDate(h.recordedAt) === date)
      entry[p.name] = point?.price ?? null
    })
    return entry
  })

  if (loading) return <div className="h-64 animate-pulse rounded-lg bg-zinc-800" />

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#71717a" }} tickLine={false} axisLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: "#71717a" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `$${v}`}
          width={65}
        />
        <Tooltip
          contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }}
          formatter={(value: any) => [formatPrice(value as number)]}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "#a1a1aa" }} />
        {products.map((p, i) => (
          <Line
            key={p.id}
            type="monotone"
            dataKey={p.name}
            stroke={LINE_COLORS[i % LINE_COLORS.length]}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
