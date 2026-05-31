"use client"

import { Element } from "@craftjs/core"
import type { ReactElement } from "react"
import { Icons } from "@workspace/ui/icons"
import { ButtonBlock, Canvas, FormBlock, InputBlock, TextBlock } from "./craft-nodes"

type ToolboxConnectors = {
  create: (element: HTMLElement, userElement: ReactElement) => void
}

type InsertPreset = {
  title: string
  eyebrow: string
  description: string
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
    eyebrow: "Text",
    description: "Large display copy for hero sections and headline stacks.",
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
    eyebrow: "Copy",
    description: "Supporting body text with responsive typography controls.",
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
    eyebrow: "CTA",
    description:
      "Call-to-action buttons with size, padding, and color controls.",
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
    eyebrow: "Form",
    description: "A form field for signups, contact forms, and email capture.",
    icon: Icons.textCursorInput,
    element: <InputBlock placeholder="Your email" borderRadius={10} />,
  },
  {
    title: "Section",
    eyebrow: "Layout",
    description:
      "A nested canvas block for hero panels, cards, and grouped layouts.",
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
    eyebrow: "Feedback",
    description:
      "A nested form area that submits its own inputs to project feedback.",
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
            className="group grid gap-2 rounded-3xl border border-border/70 bg-background/70 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-background"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                <PresetIcon className="size-4" />
              </span>
              <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                {preset.eyebrow}
              </span>
            </div>
            <div className="text-sm font-semibold text-foreground">
              {preset.title}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              {preset.description}
            </p>
          </button>
        )
      })}
    </div>
  )
}
