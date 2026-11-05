"use client"

import type { ComponentProps } from "react"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

type IconButtonProps = ComponentProps<typeof Button> & {
  /** Accessible name, also shown in the tooltip. */
  label: string
  tooltipSide?: ComponentProps<typeof TooltipContent>["side"]
}

/** Icon-only button that explains itself with a tooltip on hover/focus. */
export function IconButton({
  label,
  tooltipSide,
  size = "icon-sm",
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size={size} aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide} sideOffset={4}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
