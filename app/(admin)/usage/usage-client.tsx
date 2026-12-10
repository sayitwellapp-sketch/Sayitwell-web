"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { ChartAxis, LineChart } from "@/components/charts/line-chart";
import {
  Card,
  CardHeader,
  Grid,
  Kpi,
  Note,
  PageHeader,
  ProgressBar,
  RangeSelector,
  Table,
  Tag,
  Td,
  Tr,
  useToast,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { UsagePayload } from "@/lib/data/usage";
import { chartAxisLabels } from "@/lib/labels";
import { useEffect, useState, useTransition } from "react";

export function UsageClient({ data }: { data: UsagePayload }) {
  const [current, setCurrent] = useState(data);
  const [range, setRange] = useState<RangeKey>(data.range);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const { kpis, takeSeries, avgScoreSeries, goals, mostPrompts, leastPrompts } =
    current;
  const dauPercent = kpis.activeMembers
    ? Math.round((kpis.dau / kpis.activeMembers) * 100)
    : 0;
  const wauPercent = kpis.activeMembers
    ? Math.round((kpis.wau / kpis.activeMembers) * 100)
    : 0;
  const axis = chartAxisLabels(current.days);

  useEffect(() => {
    if (range === current.range) return;
    let cancelled = false;
    startTransition(async () => {
      try {
        const next = await apiJson<UsagePayload>(
          `/api/admin/usage?range=${range}`,
        );
        if (!cancelled) setCurrent(next);
      } catch (err) {
        if (!cancelled) {
          toast(err instanceof Error ? err.message : "Failed to load range");
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [range, current.range, toast]);
  const scoreMin = Math.max(
    0,
    Math.floor(Math.min(4, ...(avgScoreSeries.length ? avgScoreSeries : [4])) - 0.5),
  );
  const scoreMax = Math.ceil(
    Math.max(8, ...(avgScoreSeries.length ? avgScoreSeries : [8])) + 0.5,
  );

  return (
    <>
      <PageHeader
        title="Usage"
        subtitle="How members practise"
        actions={<RangeSelector value={range} onChange={setRange} />}
      />

      <Grid columns={4} className={pending ? "opacity-70 transition-opacity" : ""}>
        <Kpi
          label="Daily active"
          value={kpis.dau}
          detail={`${dauPercent}% of members`}
          gradient={G.blue}
          icon="users"
        />
        <Kpi
          label="Weekly active"
          value={kpis.wau}
          detail={`${wauPercent}% of members`}
          gradient={G.sky}
          icon="users"
        />
        <Kpi
          label="Takes today"
          value={kpis.takesToday}
          detail="Saved today"
          gradient={G.orange}
          icon="mic"
        />
        <Kpi
          label="Average streak"
          value={`${kpis.avgStreak} days`}
          detail={`Best: ${kpis.bestStreak} days`}
          gradient={G.purple}
          icon="flame"
        />
      </Grid>

      <Grid columns="2-1" className="mt-3.5">
        <Card>
          <CardHeader title="Takes per day" />
          <BarChart values={takeSeries} colors={[C.orange]} height={180} />
          <ChartAxis labels={axis} />
        </Card>
        <Card>
          <CardHeader
            title="Average score"
            action={
              <Tag
                color={C.teal}
                style={{ background: "#1DB58F1c", color: "var(--teal)" }}
              >
                Live
              </Tag>
            }
          />
          <LineChart
            values={avgScoreSeries}
            color={C.teal}
            height={180}
            min={scoreMin}
            max={scoreMax}
            label="Average score trend"
          />
          <ChartAxis labels={axis} />
          <Note className="mt-1.5">
            This is the proof the app works. Use it in marketing.
          </Note>
        </Card>
      </Grid>

      <Grid columns={2} className="mt-3.5">
        <Card>
          <CardHeader title="Main goals chosen" note="% of members" />
          {goals.length === 0 ? (
            <Note>No goal data yet.</Note>
          ) : (
            goals.map((row) => (
              <div key={row.goal} className="mb-[9px]">
                <div className="flex items-center justify-between text-[13px]">
                  <b>{row.goal}</b>
                  <b>{row.pct}%</b>
                </div>
                <div className="mt-1">
                  <ProgressBar value={row.pct * 3} color={row.color} />
                </div>
              </div>
            ))
          )}
        </Card>
        <Card>
          <CardHeader title="Prompt practice" note="From live prompts table" />
          <h3 className="text-[13px] font-bold">Most practised</h3>
          <Table className="mt-1">
            <tbody>
              {mostPrompts.map((p) => (
                <Tr key={p.id}>
                  <Td>{p.question}</Td>
                  <Td className="text-right">
                    <b>{p.uses}</b>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <h3 className="mt-3 text-[13px] font-bold">Least practised</h3>
          <Table className="mt-1">
            <tbody>
              {leastPrompts.map((p) => (
                <Tr key={p.id}>
                  <Td>{p.question}</Td>
                  <Td className="text-right">
                    <b>{p.uses}</b>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </Grid>
    </>
  );
}
