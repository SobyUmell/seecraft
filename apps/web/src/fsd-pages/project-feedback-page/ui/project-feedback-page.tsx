"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import { useSession } from "@/src/entities/session/model/use-session"
import { AuthPanel } from "@/src/features/auth/ui/auth-panel"
import { customInstance } from "@/src/shared/api/http-client"
import { useI18n, useTranslations } from "@/src/shared/i18n/i18n-provider"
import { authClient } from "@/src/shared/lib/auth-client"
import { useIsClient } from "@/src/shared/lib/use-is-client"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@workspace/ui/components/chart"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { Icons } from "@workspace/ui/icons"

type ProjectFeedbackPageProps = {
  projectId: string
}

type FeedbackItem = {
  id: string
  data: Record<string, unknown>
  createdAt: string
}

type ProjectFeedbackResponse = {
  id: string
  title: string
  feedback: FeedbackItem[]
}

type ProjectFeedbackApiResponse = {
  data: ProjectFeedbackResponse
  status: number
  headers: Headers
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function getDayKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function getFeedbackQueryKey(projectId: string) {
  return ["project-feedback", projectId] as const
}

async function getProjectFeedback(projectId: string) {
  return customInstance<ProjectFeedbackApiResponse>(
    `/api/projects/${projectId}/feedback`,
    { method: "GET" }
  )
}

function FeedbackDashboard({ projectId }: ProjectFeedbackPageProps) {
  const { locale, messages: t } = useI18n()
  const router = useRouter()
  const session = useSession()
  const feedbackQuery = useQuery({
    queryKey: getFeedbackQueryKey(projectId),
    queryFn: () => getProjectFeedback(projectId),
  })
  const project = feedbackQuery.data?.data
  const feedback = useMemo(() => project?.feedback ?? [], [project?.feedback])
  const submissionsConfig = useMemo<ChartConfig>(
    () => ({
      submissions: {
        label: t.chartSubmissions,
        color: "var(--chart-1)",
      },
    }),
    [t]
  )
  const fieldsConfig = useMemo<ChartConfig>(
    () => ({
      count: {
        label: t.chartResponses,
        color: "var(--chart-2)",
      },
    }),
    [t]
  )

  const submissionsByDay = useMemo(() => {
    const today = new Date()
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
  }, [feedback, locale])

  const fields = useMemo(() => {
    const counts = new Map<string, number>()

    for (const item of feedback) {
      for (const key of Object.keys(item.data ?? {})) {
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }

    return Array.from(counts.entries())
      .map(([field, count]) => ({ field, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 8)
  }, [feedback])

  return (
    <div className="min-h-svh bg-background p-4 sm:p-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl border border-border bg-background">
            <Icons.seeCraft className="h-7 w-5" title="SeeCraft" />
          </span>
          <div>
            <h1 className="text-lg font-semibold">{t.feedbackPageTitle}</h1>
            <p className="text-xs text-muted-foreground">
              {project?.title ?? t.feedbackLoadingProject}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/projects/${projectId}`)}
          >
            {t.feedbackBackToEditor}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              void authClient.signOut().then(() => session.refresh())
            }}
          >
            {t.signOut}
          </Button>
        </div>
      </header>

      {feedbackQuery.isLoading ? (
        <div className="grid min-h-[320px] place-items-center text-sm">
          {t.feedbackLoading}
        </div>
      ) : null}

      {feedbackQuery.isError ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.feedbackUnavailable}</CardTitle>
            <CardDescription>
              {feedbackQuery.error instanceof Error
                ? feedbackQuery.error.message
                : t.feedbackCouldNotLoad}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {project ? (
        <div className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardDescription>{t.feedbackTotalSubmissions}</CardDescription>
                <CardTitle className="text-3xl">{feedback.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>{t.feedbackFieldsCaptured}</CardDescription>
                <CardTitle className="text-3xl">{fields.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>{t.feedbackLatestResponse}</CardDescription>
                <CardTitle className="text-base">
                  {feedback[0]
                    ? formatDate(feedback[0].createdAt, locale)
                    : t.feedbackNoDataYet}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t.feedbackSubmissionsThisWeek}</CardTitle>
                <CardDescription>
                  {t.feedbackSubmissionsThisWeekDescription}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={submissionsConfig}
                  className="h-[260px] w-full"
                >
                  <BarChart data={submissionsByDay} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="submissions"
                      fill="var(--color-submissions)"
                      radius={6}
                    >
                      <LabelList
                        dataKey="submissions"
                        position="top"
                        className="fill-foreground font-medium"
                        fontSize={12}
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t.feedbackMostUsedFields}</CardTitle>
                <CardDescription>
                  {t.feedbackMostUsedFieldsDescription}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={fieldsConfig}
                  className="h-[260px] w-full"
                >
                  <BarChart data={fields} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="field" tickLine={false} axisLine={false} />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={6} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t.feedbackResponses}</CardTitle>
              <CardDescription>
                {t.feedbackResponsesDescription}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.feedbackSubmitted}</TableHead>
                    <TableHead>{t.feedbackData}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedback.length > 0 ? (
                    feedback.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(item.createdAt, locale)}
                        </TableCell>
                        <TableCell>
                          <pre className="max-w-[720px] overflow-auto rounded-xl bg-muted p-3 text-xs">
                            {JSON.stringify(item.data, null, 2)}
                          </pre>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="h-24 text-center text-muted-foreground"
                      >
                        {t.feedbackNone}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

export function ProjectFeedbackPage({ projectId }: ProjectFeedbackPageProps) {
  const t = useTranslations()
  const isClient = useIsClient()
  const session = useSession()

  if (!isClient || session.isLoading) {
    return (
      <div className="grid min-h-svh place-items-center text-sm">
        {t.loadingSession}
      </div>
    )
  }

  if (!session.isAuthenticated || !session.user) {
    return (
      <AuthPanel
        onAuthenticated={() => {
          session.refresh()
        }}
      />
    )
  }

  return <FeedbackDashboard projectId={projectId} />
}
