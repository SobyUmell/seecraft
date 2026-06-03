"use client"

import { Element } from "@craftjs/core"
import type { ReactElement } from "react"
import { Icons } from "@workspace/ui/icons"
import {
  ButtonBlock,
  Canvas,
  FormBlock,
  ImageBlock,
  InputBlock,
  TextBlock,
  VideoBlock,
} from "./craft-nodes"

type ToolboxConnectors = {
  create: (element: HTMLElement, userElement: ReactElement) => void
}

type InsertPreset = {
  title: string
  icon: React.ComponentType<{ className?: string }>
  element: ReactElement
}

type ToolboxInsertPanelProps = {
  connectors: ToolboxConnectors
  onInsert: (element: ReactElement) => void
}

const insertPresets: InsertPreset[] = [
  {
    title: "Heading",
    icon: Icons.type,
    element: (
      <TextBlock
        text="Heading"
        fontSize={36}
        color="var(--foreground)"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      />
    ),
  },
  {
    title: "Paragraph",
    icon: Icons.layoutTemplate,
    element: (
      <TextBlock
        text="Paragraph text"
        fontSize={18}
        color="var(--muted-foreground)"
        fontFamily="Inter, sans-serif"
        fontWeight="400"
      />
    ),
  },
  {
    title: "Button",
    icon: Icons.squareMousePointer,
    element: (
      <ButtonBlock
        text="Button"
        variant="default"
        fontFamily="Inter, sans-serif"
        fontWeight="500"
        paddingX={16}
        paddingY={10}
      />
    ),
  },
  {
    title: "Input",
    icon: Icons.textCursorInput,
    element: <InputBlock placeholder="Your email" borderRadius={10} />,
  },
  {
    title: "Image",
    icon: Icons.image,
    element: <ImageBlock fullWidth borderRadius={18} objectFit="cover" />,
  },
  {
    title: "Video",
    icon: Icons.video,
    element: <VideoBlock fullWidth borderRadius={18} objectFit="cover" />,
  },
  {
    title: "Section",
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
    title: "Form",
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
        <InputBlock placeholder="Your email" name="email" borderRadius={10} />
        <InputBlock placeholder="Message" name="message" borderRadius={10} />
        <ButtonBlock text="Send feedback" variant="default" />
      </Element>
    ),
  },
]

export function ToolboxInsertPanel({
  connectors,
  onInsert,
}: ToolboxInsertPanelProps) {
  return (
    <div className="grid gap-3">
      {insertPresets.map((preset) => {
        const PresetIcon = preset.icon

        return (
          <button
            key={preset.title}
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
