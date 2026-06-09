"use client"

import { useTranslations } from "@/src/shared/i18n/i18n-provider"
import { getViewportLabel } from "@/src/shared/i18n/translations"
import { Button } from "@workspace/ui/components/button"
import { CardHeader } from "@workspace/ui/components/card"
import { TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Icons } from "@workspace/ui/icons"
import { cn } from "@workspace/ui/lib/utils"
import { editorViewportOptions, type EditorViewport } from "./editor-responsive"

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
        {editorViewportOptions.map((option) => {
          const OptionIcon = viewportIcons[option.value]

          return (
            <Button
              key={option.value}
              type="button"
              onClick={() => onViewportChange(option.value)}
              className={cn(
                "text-xs",
                viewport === option.value
                  ? "border-foreground/10 bg-foreground text-background shadow-sm"
                  : "border-border/70 bg-background/70 text-muted-foreground"
              )}
            >
              <OptionIcon className="size-4 shrink-0" />
              {getViewportLabel(option.value, t)}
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
