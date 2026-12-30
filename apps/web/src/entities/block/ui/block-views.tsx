import type { ComponentProps } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import type { EditorViewport } from "../model/viewport"
import {
  getTextBlockStyle,
  getButtonBlockStyle,
  getMediaBlockStyle,
} from "../lib/responsive"

type BlockLayout = {
  block: Record<string, unknown>
  viewport: EditorViewport
}

// The editor supplies refs, menu handlers and inline editing as children.
// Published pages use the same elements with plain text.
export function TextView({
  block,
  viewport,
  ...attributes
}: BlockLayout & ComponentProps<"p">) {
  return <p {...attributes} style={getTextBlockStyle(block, viewport)} />
}

export function ButtonView({
  block,
  viewport,
  ...attributes
}: BlockLayout & ComponentProps<typeof Button>) {
  return <Button {...attributes} style={getButtonBlockStyle(block, viewport)} />
}

export function InputView({
  placeholder,
  fallback,
  ...attributes
}: Omit<ComponentProps<typeof Input>, "placeholder"> & {
  placeholder: unknown
  fallback: string
}) {
  return <Input {...attributes} placeholder={String(placeholder ?? fallback)} />
}

type MediaProps = BlockLayout & {
  src: string
  objectFit: unknown
  // In the editor the draggable wrapper already owns sizing and margins.
  wrapped?: boolean
  selected?: boolean
}

export function ImageView({
  block,
  viewport,
  src,
  alt,
  objectFit,
  wrapped,
}: MediaProps & { alt: string }) {
  const style = wrapped
    ? ({
        objectFit:
          objectFit === "contain" || objectFit === "fill" ? objectFit : "cover",
      } as const)
    : getMediaBlockStyle(block, viewport)
  return (
    <img
      src={src}
      alt={alt}
      className={wrapped ? "block h-full w-full" : "my-4 block h-auto w-full"}
      style={style}
    />
  )
}

export function VideoView({
  block,
  viewport,
  src,
  objectFit,
  wrapped,
  selected,
}: MediaProps) {
  return (
    <video
      src={src}
      controls
      className={
        wrapped
          ? cn(
              "block h-full w-full bg-black",
              !selected && "pointer-events-none"
            )
          : "my-4 block w-full bg-black"
      }
      style={{
        ...(wrapped ? {} : getMediaBlockStyle(block, viewport)),
        objectFit:
          objectFit === "cover" || objectFit === "fill" ? objectFit : "contain",
      }}
    />
  )
}
