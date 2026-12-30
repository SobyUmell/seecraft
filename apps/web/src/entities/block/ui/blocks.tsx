"use client"
import { libraryResolver } from "./library-block"
import { TextBlock } from "./text-block"
import { ButtonBlock } from "./button-block"
import { Canvas, FormBlock } from "./canvas-block"
import { InputBlock } from "./input-block"
import { ImageBlock, VideoBlock } from "./media-blocks"
export {
  Canvas,
  FormBlock,
  TextBlock,
  ButtonBlock,
  ImageBlock,
  VideoBlock,
  InputBlock,
}
/** Craft.js resolver: every block that may appear in a serialized page. */
export const blockResolver = {
  ...libraryResolver,
  // Registered as "CanvasBlock", not "Canvas": Craft.js hard-maps the resolved
  // name "Canvas" to its own deprecated built-in <Canvas> on deserialize, so a
  // user component under that key can never be loaded back.
  CanvasBlock: Canvas,
  TextBlock,
  ButtonBlock,
  InputBlock,
  FormBlock,
  ImageBlock,
  VideoBlock,
}
