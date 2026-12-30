"use client"

import { useNode } from "@craftjs/core"
import { ImageView, VideoView } from "./block-views"
import { useTranslations } from "@/shared/i18n"
import { UploadButton } from "@/shared/ui"
import { cn } from "@workspace/ui/lib/utils"
import { getMediaBlockStyle, resolveResponsiveProps } from "../lib/responsive"
import { useEditorViewport } from "../model/viewport-context"
import { useBlockContextMenu } from "./use-block-context-menu"

type UploadedFile = {
  name?: string
  serverData?: { name?: string; url?: string }
  ufsUrl?: string
  url?: string
}

type MediaBlockProps = {
  src?: string
  alt?: string
  objectFit?: "cover" | "contain" | "fill"
  borderRadius?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

function getUploadedFileUrl(file: UploadedFile | undefined) {
  return file?.url ?? file?.ufsUrl ?? file?.serverData?.url ?? ""
}

function MediaUploadButton({
  endpoint,
  onUploaded,
}: {
  endpoint: "image" | "video"
  onUploaded: (file: { url: string; name: string }) => void
}) {
  return (
    <UploadButton
      endpoint={endpoint}
      onClientUploadComplete={(files) => {
        const file = files[0] as UploadedFile | undefined
        const url = getUploadedFileUrl(file)

        if (url) {
          onUploaded({ url, name: file?.name ?? file?.serverData?.name ?? "" })
        }
      }}
    />
  )
}

function MediaBlock({
  kind,
  block: props,
}: {
  kind: "image" | "video"
  block: MediaBlockProps
}) {
  const t = useTranslations()
  const {
    id,
    actions: { setProp },
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(props, viewport)
  const src = String(resolved.src ?? props.src ?? "")
  const setMedia = ({ url, name }: { url: string; name: string }) =>
    setProp((currentProps: MediaBlockProps) => {
      currentProps.src = url
      if (kind === "image") currentProps.alt = name
    })

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      onContextMenu={handleContextMenu}
      className={cn(
        // No overflow clipping here: Craft treats a clipped block as out of
        // flow and draws a vertical drop line beside it instead of a
        // horizontal one. The inner box clips the rounded corners instead.
        "my-4 rounded-2xl transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getMediaBlockStyle(props, viewport)}
    >
      <div className="relative h-full overflow-hidden rounded-[inherit]">
        {src ? (
          kind === "image" ? (
            <ImageView
              wrapped
              block={props}
              viewport={viewport}
              src={src}
              alt={String(resolved.alt ?? props.alt ?? t.uploadedImageAlt)}
              objectFit={resolved.objectFit}
            />
          ) : (
            <VideoView
              wrapped
              selected={selected}
              block={props}
              viewport={viewport}
              src={src}
              objectFit={resolved.objectFit}
            />
          )
        ) : (
          <div className="grid h-full min-h-48 place-items-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
            <div>{kind === "image" ? t.uploadImage : t.uploadVideo}</div>
            {selected ? (
              <MediaUploadButton endpoint={kind} onUploaded={setMedia} />
            ) : null}
          </div>
        )}
        {src && selected ? (
          <div className="absolute inset-x-0 bottom-0 border-t border-border bg-background/90 p-3 backdrop-blur">
            <MediaUploadButton endpoint={kind} onUploaded={setMedia} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function ImageBlock(props: MediaBlockProps) {
  return <MediaBlock kind="image" block={props} />
}

ImageBlock.craft = {
  displayName: "Image",
  props: {
    src: "",
    alt: "",
    objectFit: "cover",
    borderRadius: 18,
    fullWidth: true,
  },
}

export function VideoBlock(props: MediaBlockProps) {
  return <MediaBlock kind="video" block={props} />
}

VideoBlock.craft = {
  displayName: "Video",
  props: {
    src: "",
    objectFit: "contain",
    borderRadius: 18,
    fullWidth: true,
  },
}
