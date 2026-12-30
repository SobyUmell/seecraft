/** Keep the original key for the first value and reserve all explicit names. */
export function collectFeedback(data: FormData) {
  const reserved = new Set(data.keys())
  const fields = new Map<string, string>()
  const nextSuffix = new Map<string, number>()
  for (const [name, value] of data) {
    let key = name
    if (fields.has(name)) {
      let suffix = nextSuffix.get(name) ?? 2
      do {
        key = name + "_" + suffix++
      } while (reserved.has(key) || fields.has(key))
      nextSuffix.set(name, suffix)
    }
    fields.set(key, String(value))
  }
  return Object.fromEntries(fields)
}
