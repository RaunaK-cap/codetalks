"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { type Scored, overallOf } from "@/components/section-cards"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const chartConfig = {
  score: { label: "Score", color: "var(--chart-1)" },
} satisfies ChartConfig

const RANGES = { all: Infinity, "90d": 90, "30d": 30 } as const
type Range = keyof typeof RANGES

// Overall score of each scored interview, oldest on the left.
export function ChartAreaInteractive({ scored, className }: { scored: Scored[]; className?: string }) {
  const [range, setRange] = React.useState<Range>("all")

  const since = Date.now() - RANGES[range] * 86_400_000
  const data = scored
    .filter((i) => new Date(i.createdAt).getTime() >= since)
    .map((i) => ({ date: i.createdAt, score: Number(overallOf(i).toFixed(2)) }))
    .reverse()

  return (
    <Card className={`@container/card ${className ?? ""}`}>
      <CardHeader>
        <CardTitle>Score over time</CardTitle>
        <CardDescription>Overall score of each interview, out of 5</CardDescription>
        <CardAction>
          <ToggleGroup
            multiple={false}
            value={[range]}
            onValueChange={(v) => setRange((v[0] as Range) ?? "all")}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="90d">90 days</ToggleGroupItem>
            <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-2 sm:px-6">
        {data.length === 0 ? (
          <div className="grid h-[220px] place-items-center rounded-lg border border-dashed text-caption text-muted-foreground">
            No scored interviews in this range yet.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
            <AreaChart data={data} margin={{ left: -24, right: 8 }}>
              <defs>
                <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-score)" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="var(--color-score)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tickLine={false} axisLine={false} width={40} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(v) => new Date(v).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(v) => new Date(v).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    indicator="dot"
                  />
                }
              />
              <Area dataKey="score" type="monotone" fill="url(#fillScore)" stroke="var(--color-score)" strokeWidth={2} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
