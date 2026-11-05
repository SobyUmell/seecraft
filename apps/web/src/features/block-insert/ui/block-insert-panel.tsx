"use client"

import { Element } from "@craftjs/core"
import type { ReactElement } from "react"
import {
  ButtonBlock,
  Canvas,
  defaultFontFamily,
  FormBlock,
  ImageBlock,
  InputBlock,
  TextBlock,
  VideoBlock,
} from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Icons } from "@workspace/ui/icons"

export type BlockConnectors = {
  create: (element: HTMLElement, userElement: ReactElement) => void
}

type InsertPreset = {
  id: string
  title: string
  icon: React.ComponentType<{ className?: string }>
  element: ReactElement
}

type BlockInsertPanelProps = {
  connectors: BlockConnectors
  onInsert: (element: ReactElement) => void
}

export function BlockInsertPanel({
  connectors,
  onInsert,
}: BlockInsertPanelProps) {
  const t = useTranslations()
  const insertPresets: InsertPreset[] = [
    {
      id: "heading",
      title: t.insertHeading,
      icon: Icons.type,
      element: (
        <TextBlock
          text={t.insertHeadingText}
          fontSize={36}
          color="var(--foreground)"
          fontFamily={defaultFontFamily}
          fontWeight="700"
        />
      ),
    },
    {
      id: "paragraph",
      title: t.insertParagraph,
      icon: Icons.layoutTemplate,
      element: (
        <TextBlock
          text={t.insertParagraphText}
          fontSize={18}
          color="var(--muted-foreground)"
          fontFamily={defaultFontFamily}
          fontWeight="400"
        />
      ),
    },
    {
      id: "button",
      title: t.insertButton,
      icon: Icons.squareMousePointer,
      element: (
        <ButtonBlock
          text={t.insertButtonText}
          variant="default"
          fontFamily={defaultFontFamily}
          fontWeight="500"
          paddingX={16}
          paddingY={10}
        />
      ),
    },
    {
      id: "input",
      title: t.insertInput,
      icon: Icons.textCursorInput,
      element: (
        <InputBlock placeholder={t.insertEmailPlaceholder} borderRadius={10} />
      ),
    },
    {
      id: "image",
      title: t.insertImage,
      icon: Icons.image,
      element: <ImageBlock fullWidth borderRadius={18} objectFit="cover" />,
    },
    {
      id: "video",
      title: t.insertVideo,
      icon: Icons.video,
      element: <VideoBlock fullWidth borderRadius={18} objectFit="contain" />,
    },
    {
      id: "section",
      title: t.insertSection,
      icon: Icons.panelTop,
      element: (
        <Element
          is={Canvas}
          canvas
          className="bg-accent/40"
          padding={24}
          borderRadius={24}
          minHeight={240}
        />
      ),
    },
    {
      id: "form",
      title: t.insertForm,
      icon: Icons.clipboardList,
      element: (
        <Element
          is={FormBlock}
          canvas
          className="bg-background"
          padding={24}
          borderRadius={24}
          minHeight={220}
        >
          <InputBlock
            placeholder={t.insertEmailPlaceholder}
            name="email"
            borderRadius={10}
          />
          <InputBlock
            placeholder={t.insertMessagePlaceholder}
            name="message"
            borderRadius={10}
          />
          <ButtonBlock text={t.insertSendFeedback} variant="default" />
        </Element>
      ),
    },
  ]

  return (
    <div className="grid gap-3">
      {insertPresets.map((preset) => {
        const PresetIcon = preset.icon

        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onInsert(preset.element)}
            ref={(ref) => {
              if (ref) {
                connectors.create(ref, preset.element)
              }
            }}
            className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 p-3 text-left shadow-sm transition-transform hover:scale-[1.02]"
          >
            <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <PresetIcon className="size-4" />
            </span>
            <div className="text-sm font-semibold text-foreground">
              {preset.title}
            </div>
          </button>
        )
      })}
    </div>
  )
}
