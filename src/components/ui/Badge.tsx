import { cn } from "@/lib/utils"

type BadgeVariant = "nvidia" | "amd" | "intel" | "success" | "warning" | "danger" | "default"

const variants: Record<BadgeVariant, string> = {
  nvidia: "bg-green-500/10 text-green-400 border-green-500/20",
  amd: "bg-red-500/10 text-red-400 border-red-500/20",
  intel: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  warning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  danger: "bg-red-500/10 text-red-400 border-red-500/20",
  default: "bg-zinc-700/50 text-zinc-300 border-zinc-600",
}

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
