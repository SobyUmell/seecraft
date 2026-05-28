"use client"

import { cn } from "@workspace/ui/lib/utils"

type FieldProps = {
  label: string
  children: React.ReactNode
}

type NativeSelectProps = React.ComponentProps<"select">

export function Field({ label, children }: FieldProps) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  )
}

export function NativeSelect({ className, ...props }: NativeSelectProps) {
  return (
    <select
      className={cn(
        "h-9 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}
