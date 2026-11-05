"use client"

import {
  editorViewports,
  getViewportLabel,
  type EditorViewport,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import { CardHeader } from "@workspace/ui/components/card"
import { TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import { cn } from "@workspace/ui/lib/utils"

type ToolboxHeaderProps = {
  viewport: EditorViewport
  onViewportChange: (viewport: EditorViewport) => void
}

const viewportIcons: Record<EditorViewport, typeof Icons.monitor> = {
  desktop: Icons.monitor,
  tablet: Icons.tablet,
  mobile: Icons.smartphone,
}

export function ToolboxHeader({
  viewport,
  onViewportChange,
}: ToolboxHeaderProps) {
  const t = useTranslations()

  return (
    <CardHeader className="gap-4">
      <div className="grid grid-cols-3 gap-2">
        {editorViewports.map((option) => {
          const OptionIcon = viewportIcons[option]

          return (
            <Button
              key={option}
              type="button"
              onClick={() => onViewportChange(option)}
              className={cn(
                "text-xs",
                viewport === option
                  ? "border-foreground/10 bg-foreground text-background shadow-sm"
                  : "border-border/70 bg-background/70 text-muted-foreground"
              )}
            >
              <OptionIcon className="size-4 shrink-0" />
              {getViewportLabel(option, t)}
            </Button>
          )
        })}
      </div>

      <TabsList>
        <TabsTrigger value="insert">
          <Icons.sparkles className="size-4" />
          {t.toolboxInsert}
        </TabsTrigger>
        <TabsTrigger value="style">
          <Icons.slidersHorizontal className="size-4" />
          {t.toolboxStyle}
        </TabsTrigger>
      </TabsList>
    </CardHeader>
  )
}
