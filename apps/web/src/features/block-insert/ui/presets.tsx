"use client"

import { Element } from "@craftjs/core"
import type { ReactElement } from "react"
import {
  ButtonBlock,
  libraryBlocks,
  libraryKinds,
  libraryResolver,
  type Category,
  type Access,
  Canvas,
  defaultFontFamily,
  FormBlock,
  ImageBlock,
  InputBlock,
  TextBlock,
  VideoBlock,
} from "@/entities/block"
import type { Messages } from "@/shared/i18n"

type InsertPreset = {
  id: string
  title: string
  category: Category
  access: Access
  element: ReactElement
}

export function getPresets(t: Messages) {
  const insertPresets: InsertPreset[] = [
    {
      id: "heading",
      category: "libraryBasic",
      access: "free",
      title: t.insertHeading,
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
      category: "libraryBasic",
      access: "free",
      title: t.insertParagraph,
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
      category: "libraryBasic",
      access: "free",
      title: t.insertButton,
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
      category: "libraryForms",
      access: "free",
      title: t.insertInput,
      element: (
        <InputBlock placeholder={t.insertEmailPlaceholder} borderRadius={10} />
      ),
    },
    {
      id: "image",
      category: "libraryMedia",
      access: "free",
      title: t.insertImage,
      element: <ImageBlock fullWidth borderRadius={18} objectFit="cover" />,
    },
    {
      id: "video",
      category: "libraryMedia",
      access: "free",
      title: t.insertVideo,
      element: <VideoBlock fullWidth borderRadius={18} objectFit="contain" />,
    },
    {
      id: "section",
      category: "libraryLayout",
      access: "free",
      title: t.insertSection,
      element: (
        <Element
          is={Canvas}
          canvas
          padding={24}
          borderRadius={24}
          minHeight={240}
        />
      ),
    },
    {
      id: "form",
      category: "libraryForms",
      access: "free",
      title: t.insertForm,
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

    ...libraryKinds.map((kind) => {
      const def = libraryBlocks[kind]
      const Component = libraryResolver[kind]
      return {
        id: def.id,
        title: t[def.title],
        category: def.category,
        access: def.access,
        element: <Component {...def.defaults(t)} />,
      }
    }),
  ]
  return insertPresets
}
