"use client"

import { Button } from "@workspace/ui/components/button"
import { CardHeader } from "@workspace/ui/components/card"
import { TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import { cn } from "@workspace/ui/lib/utils"
import { editorViewportOptions, type EditorViewport } from "./editor-responsive"

type ToolboxHeaderProps = {
  viewport: EditorViewport
  totalNodes: number
  sectionCount: number
  hasSelection: boolean
  onViewportChange: (viewport: EditorViewport) => void
}

const viewportIcons: Record<EditorViewport, typeof Icons.monitor> = {
  desktop: Icons.monitor,
  tablet: Icons.tablet,
  mobile: Icons.smartphone,
}

function MetricPill({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/70 px-3 py-2">
      <div className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
        {label}
      </div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </div>
  )
}

export function ToolboxHeader({
  viewport,
  totalNodes,
  sectionCount,
  hasSelection,
  onViewportChange,
}: ToolboxHeaderProps) {
  return (
    <CardHeader className="gap-4">
      <div className="grid grid-cols-3 gap-2">
        {editorViewportOptions.map((option) => {
          const OptionIcon = viewportIcons[option.value]

          return (
            <Button
              key={option.value}
              type="button"
              onClick={() => onViewportChange(option.value)}
              className={cn(
                viewport === option.value
                  ? "border-foreground/10 bg-foreground text-background shadow-sm"
                  : "border-border/70 bg-background/70 text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              <OptionIcon className="size-4 shrink-0" />
              {option.label}
            </Button>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <MetricPill label="Elements" value={totalNodes} />
        <MetricPill label="Sections" value={sectionCount} />
        <MetricPill label="Selected" value={hasSelection ? 1 : 0} />
      </div>

      <TabsList>
        <TabsTrigger value="insert">
          <Icons.sparkles className="size-4" />
          Insert
        </TabsTrigger>
        <TabsTrigger value="style">
          <Icons.slidersHorizontal className="size-4" />
          Style
        </TabsTrigger>
      </TabsList>
    </CardHeader>
  )
}
