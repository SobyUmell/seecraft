"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useIsClient } from "@/src/shared/lib/use-is-client"
import { Button } from "@workspace/ui/components/button"

export function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme()
  const isClient = useIsClient()

  if (!isClient) {
    return (
      <Button variant="outline" size="sm" disabled>
        Theme
      </Button>
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      <span className="ml-2">{isDark ? "Light" : "Dark"}</span>
    </Button>
  )
}
