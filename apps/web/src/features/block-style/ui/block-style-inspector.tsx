"use client"

import { LibraryControls } from "./library-controls"
import { isLibraryKind, getViewportLabel } from "@/entities/block"
import { useTranslations } from "@/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import type { BlockStyleInspectorProps } from "./control-types"
import { TextBlockControls } from "./text-block-controls"
import { ButtonBlockControls } from "./button-block-controls"
import { InputBlockControls } from "./input-block-controls"
import { MediaBlockControls } from "./media-block-controls"
import { CanvasControls } from "./canvas-controls"
import { SpacingControls } from "./spacing-controls"

export function BlockStyleInspector({
  selectedNodeId,
  selectedNode,
  selectedProps,
  selectedType,
  viewport,
  onUpdateSelectedProp,
  onClearViewportOverrides,
}: BlockStyleInspectorProps) {
  const t = useTranslations()

  return (
    <div className="grid gap-4">
      {selectedNode && viewport !== "desktop" ? (
        <Button size="sm" variant="outline" onClick={onClearViewportOverrides}>
          {t.styleClearViewportOverrides(getViewportLabel(viewport, t))}
        </Button>
      ) : null}

      {!selectedNode ? (
        <p className="text-xs leading-5 text-muted-foreground">
          {t.styleSelectElementHint}
        </p>
      ) : null}

      {isLibraryKind(selectedType) ? (
        <LibraryControls
          kind={selectedType}
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
      {selectedType === "TextBlock" ? (
        <TextBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "ButtonBlock" ? (
        <ButtonBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "InputBlock" ? (
        <InputBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "ImageBlock" || selectedType === "VideoBlock" ? (
        <MediaBlockControls
          selectedProps={selectedProps}
          viewport={viewport}
          isVideo={selectedType === "VideoBlock"}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedType === "CanvasBlock" ||
      selectedType === "Canvas" ||
      selectedType === "FormBlock" ||
      selectedType === "div" ? (
        <CanvasControls
          selectedProps={selectedProps}
          viewport={viewport}
          isPageCanvas={selectedNodeId === "ROOT"}
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}

      {selectedNode && selectedNodeId !== "ROOT" ? (
        <SpacingControls
          selectedProps={selectedProps}
          viewport={viewport}
          withPadding={
            selectedType === "TextBlock" || selectedType === "InputBlock"
          }
          onUpdateSelectedProp={onUpdateSelectedProp}
        />
      ) : null}
    </div>
  )
}
