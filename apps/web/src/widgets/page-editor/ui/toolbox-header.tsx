"use client"

import {
  editorViewports,
  getViewportLabel,
  type EditorViewport,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { IconButton } from "@/shared/ui"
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
    <CardHeader className="gap-3 border-b px-4 pt-3 pb-3">
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {editorViewports.map((option) => {
          const OptionIcon = viewportIcons[option]

          return (
            <IconButton
              key={option}
              type="button"
              size="default"
              label={getViewportLabel(option, t)}
              aria-pressed={viewport === option}
              onClick={() => onViewportChange(option)}
              className={cn(
                "w-full",
                viewport === option
                  ? "border-border bg-white text-primary shadow-sm hover:bg-white hover:text-primary"
                  : "border-transparent bg-transparent text-muted-foreground shadow-none hover:bg-white/70"
              )}
            >
              <OptionIcon className="size-4 shrink-0" />
            </IconButton>
          )
        })}
      </div>

      <TabsList className="w-full [&_button]:text-xs">
        <TabsTrigger value="insert">
          <Icons.sparkles className="size-4" />
          {t.toolboxInsert}
        </TabsTrigger>
        <TabsTrigger value="sections">
          <Icons.layoutTemplate className="size-4" />
          {t.sectionLibrary}
        </TabsTrigger>
        <TabsTrigger value="style">
          <Icons.slidersHorizontal className="size-4" />
          {t.toolboxStyle}
        </TabsTrigger>
      </TabsList>
    </CardHeader>
  )
}
