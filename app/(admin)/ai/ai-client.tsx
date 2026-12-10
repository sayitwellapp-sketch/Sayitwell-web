"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { ChartAxis } from "@/components/charts/line-chart";
import {
  Card,
  CardHeader,
  Grid,
  Kpi,
  Note,
  PageHeader,
  RangeSelector,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { AiPayload } from "@/lib/data/ai";
import { chartAxisLabels } from "@/lib/labels";
import { useEffect, useState, useTransition } from "react";

export function AiClient({ data }: { data: AiPayload }) {
  const [current, setCurrent] = useState(data);
  const [range, setRange] = useState<RangeKey>(data.range);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (range === current.range) return;
    let cancelled = false;
    startTransition(async () => {
      try {
        const next = await apiJson<AiPayload>(`/api/admin/ai?range=${range}`);
        if (!cancelled) {
          setCurrent(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load range");
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [range, current.range]);

  return (
    <>
      <PageHeader
        title="AI activity"
        subtitle="Saved practice takes from app members"
        actions={<RangeSelector value={range} onChange={setRange} />}
      />

      <Grid columns={2} className={pending ? "opacity-70 transition-opacity" : ""}>
        <Kpi
          label="Saved takes today"
          value={current.kpis.takesToday}
          detail="From the takes table"
          gradient={G.blue}
          icon="mic"
        />
        <Kpi
          label="App members"
          value={current.kpis.activeMembers}
          detail="Excludes admins and test accounts"
          gradient={G.purple}
          icon="users"
        />
      </Grid>

      <Card className="mt-3.5">
        <CardHeader title="Saved takes per day" />
        <BarChart values={current.takeSeries} colors={[C.purple]} height={200} />
        <ChartAxis labels={chartAxisLabels(current.days)} />
        {error ? <Note className="mt-2 text-[#C2401F]">{error}</Note> : null}
      </Card>

      <Note className="mt-3">
        AI costs, model settings, and fairness reviews are not stored in the
        current database, so those metrics and controls are unavailable here.
      </Note>
    </>
  );
}
