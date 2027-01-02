"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import {
  getSubmissionsByDay,
  getTopFeedbackFields,
  type FeedbackSubmission,
} from "@/entities/feedback"
import { useI18n } from "@/shared/i18n"
import { formatDateTime } from "@/shared/lib"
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

type FeedbackDashboardProps = {
  /** Submissions ordered newest first. */
  feedback: FeedbackSubmission[]
}

export function FeedbackDashboard({ feedback }: FeedbackDashboardProps) {
  const { locale, messages: t } = useI18n()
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
  const submissionsByDay = useMemo(
    () => getSubmissionsByDay(feedback, locale),
    [feedback, locale]
  )
  const fields = useMemo(() => getTopFeedbackFields(feedback), [feedback])

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3 [&_[data-slot=card]]:shadow-none">
        <Card>
          <CardHeader>
            <CardDescription>{t.feedbackTotalSubmissions}</CardDescription>
            <CardTitle className="text-3xl font-bold tracking-tight text-primary tabular-nums">
              {feedback.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>{t.feedbackFieldsCaptured}</CardDescription>
            <CardTitle className="text-3xl font-bold tracking-tight text-primary tabular-nums">
              {fields.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>{t.feedbackLatestResponse}</CardDescription>
            <CardTitle className="text-base">
              {feedback[0]
                ? formatDateTime(feedback[0].createdAt, locale)
                : t.feedbackNoDataYet}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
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
            <ChartContainer config={fieldsConfig} className="h-[260px] w-full">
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
          <CardDescription>{t.feedbackResponsesDescription}</CardDescription>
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
                      {formatDateTime(item.createdAt, locale)}
                    </TableCell>
                    <TableCell>
                      <pre className="max-w-[min(60vw,720px)] overflow-auto rounded-xl bg-muted p-3 text-xs">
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
  )
}
