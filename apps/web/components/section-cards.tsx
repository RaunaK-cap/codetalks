"use client"

import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"
import type { Dimension, InterviewSummary } from "@repo/contracts"

import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { DIMENSIONS, DIMENSION_LABEL, average, reposTitle } from "@/lib/labels"

export type Scored = InterviewSummary & { scores: NonNullable<InterviewSummary["scores"]> }

const DAY = 86_400_000
export const overallOf = (i: Scored) => average(i.scores.map((s) => s.score)) ?? 0
const scoreOf = (i: Scored, d: Dimension) => i.scores.find((s) => s.dimension === d)?.score ?? 0
const dimAvg = (scored: Scored[], d: Dimension) => average(scored.map((i) => scoreOf(i, d))) ?? 0

function Trend({ value, digits = 1 }: { value: number | null; digits?: number }) {
  if (value === null) return null
  const up = value >= 0
  return (
    <Badge variant="outline">
      {up ? <TrendingUpIcon /> : <TrendingDownIcon />}
      {up ? "+" : ""}
      {value.toFixed(digits)}
    </Badge>
  )
}

function Stat({
  label,
  value,
  trend,
  line,
  hint,
}: {
  label: string
  value: React.ReactNode
  trend?: React.ReactNode
  line: string
  hint: string
}) {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-h1 font-semibold tabular-nums @[250px]/card:text-[1.25rem]">{value}</CardTitle>
        {trend && <CardAction>{trend}</CardAction>}
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1 text-label">
        <div className="line-clamp-1 font-medium">{line}</div>
        <div className="line-clamp-1 text-muted-foreground">{hint}</div>
      </CardFooter>
    </Card>
  )
}

// Four headline numbers, all from the user's own interviews.
export function SectionCards({ all, scored }: { all: InterviewSummary[]; scored: Scored[] }) {
  const now = Date.now()
  const age = (i: InterviewSummary) => now - new Date(i.createdAt).getTime()
  const last30 = all.filter((i) => age(i) < 30 * DAY).length
  const prev30 = all.filter((i) => age(i) >= 30 * DAY && age(i) < 60 * DAY).length

  const latest = scored[0]
  const last = latest ? overallOf(latest) : null
  const lastDelta = scored.length >= 2 ? overallOf(scored[0]!) - overallOf(scored[1]!) : null
  const avg = scored.length ? average(scored.map(overallOf)) : null
  const weakest = scored.length ? [...DIMENSIONS].sort((a, b) => dimAvg(scored, a) - dimAvg(scored, b))[0]! : null

  return (
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-none @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Stat
        label="Last score"
        value={last === null ? "–" : `${last.toFixed(1)}/5`}
        trend={<Trend value={lastDelta} />}
        line={latest ? reposTitle(latest.repos) : "No report yet"}
        hint={lastDelta === null ? "Compared with your previous interview" : lastDelta >= 0 ? "Up from your previous interview" : "Down from your previous interview"}
      />
      <Stat
        label="Average score"
        value={avg === null ? "–" : `${avg.toFixed(1)}/5`}
        line={`Across ${scored.length} scored interview${scored.length === 1 ? "" : "s"}`}
        hint="All five skills, equally weighted"
      />
      <Stat
        label="Interviews this month"
        value={last30}
        trend={all.length ? <Trend value={last30 - prev30} digits={0} /> : undefined}
        line={`${all.length} in total`}
        hint="Compared with the 30 days before"
      />
      <Stat
        label="Work on"
        value={weakest ? DIMENSION_LABEL[weakest] : "–"}
        line={weakest ? `${dimAvg(scored, weakest).toFixed(1)} average, your lowest skill` : "Your weakest skill shows here"}
        hint="Practise this one next"
      />
    </div>
  )
}
