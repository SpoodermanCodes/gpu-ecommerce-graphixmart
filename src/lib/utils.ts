import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date))
}

// calculates the price change between oldest and newest price points
export function getPriceChange(history: { price: number }[]): {
  change: number
  percentChange: number
  direction: "up" | "down" | "stable"
} {
  if (history.length < 2) return { change: 0, percentChange: 0, direction: "stable" }

  const oldest = history[0].price
  const newest = history[history.length - 1].price
  const change = newest - oldest
  const percentChange = (change / oldest) * 100

  return {
    change,
    percentChange,
    direction: change > 0 ? "up" : change < 0 ? "down" : "stable",
  }
}
