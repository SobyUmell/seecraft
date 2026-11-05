import type { FeedbackSubmission } from "@/shared/api"

function getDayKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

/** Submission counts for each of the last seven days, oldest first. */
export function getSubmissionsByDay(
  feedback: FeedbackSubmission[],
  locale: string,
  now = new Date()
) {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    return {
      day: getDayKey(date),
      label: date.toLocaleDateString(locale, { weekday: "short" }),
      submissions: 0,
    }
  })
  const dayByKey = new Map(days.map((day) => [day.day, day]))

  for (const item of feedback) {
    const day = dayByKey.get(getDayKey(new Date(item.createdAt)))
    if (day) {
      day.submissions += 1
    }
  }

  return days
}

/** The most frequently submitted form fields, most used first. */
export function getTopFeedbackFields(
  feedback: FeedbackSubmission[],
  limit = 8
) {
  const counts = new Map<string, number>()

  for (const item of feedback) {
    for (const key of Object.keys(item.data ?? {})) {
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }

  return Array.from(counts.entries())
    .map(([field, count]) => ({ field, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, limit)
}
