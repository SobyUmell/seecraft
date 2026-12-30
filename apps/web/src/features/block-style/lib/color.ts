export function normalizeColorValue(value: string) {
  const trimmedValue = value.trim()

  if (/^#[0-9a-fA-F]{6}$/.test(trimmedValue)) {
    return trimmedValue
  }

  if (/^#[0-9a-fA-F]{3}$/.test(trimmedValue)) {
    return `#${trimmedValue
      .slice(1)
      .split("")
      .map((character) => character + character)
      .join("")}`
  }

  return null
}

let colorProbe: CanvasRenderingContext2D | null | undefined

/**
 * Converts any CSS color (rgb, oklch, named...) to the #rrggbb form a native
 * color input needs. Transparent or unparsable colors return null.
 */
export function toHexColor(value: string): string | null {
  const hex = normalizeColorValue(value)
  if (hex) {
    return hex.toLowerCase()
  }

  if (colorProbe === undefined) {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1
    colorProbe = canvas.getContext("2d", { willReadFrequently: true })
  }
  if (!colorProbe || !value) {
    return null
  }

  colorProbe.clearRect(0, 0, 1, 1)
  colorProbe.fillStyle = "#000000"
  colorProbe.fillStyle = value
  colorProbe.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0, a = 0] = colorProbe.getImageData(0, 0, 1, 1).data

  if (a === 0) {
    return null
  }

  return `#${[r, g, b].map((part) => part.toString(16).padStart(2, "0")).join("")}`
}
