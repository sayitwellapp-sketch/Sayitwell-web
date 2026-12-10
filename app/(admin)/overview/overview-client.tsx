"use client";

import { DonutChart } from "@/components/charts/donut-chart";
import {
  Card,
  CardHeader,
  Grid,
  Kpi,
  PageHeader,
  RangeSelector,
  StatCard,
  useToast,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import type { OverviewPayload } from "@/lib/data/overview";
import { money } from "@/lib/format";
import { apiJson } from "@/lib/client-api";
import { useEffect, useState, useTransition } from "react";

const RANGE_LABELS: Record<RangeKey, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
  "12m": "12 months",
};

export function OverviewClient({ data }: { data: OverviewPayload }) {
  const [current, setCurrent] = useState(data);
  const [range, setRange] = useState<RangeKey>(data.range);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const { kpis, pricing, stores } = current;

  useEffect(() => {
    if (range === current.range) return;
    let cancelled = false;
    startTransition(async () => {
      try {
        const next = await apiJson<OverviewPayload>(
          `/api/admin/overview?range=${range}`,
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

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Live member, subscription, transaction, and practice data"
        actions={<RangeSelector value={range} onChange={setRange} />}
      />

      <Grid columns={4} className={pending ? "opacity-70 transition-opacity" : ""}>
        <Kpi
          label="Member accounts"
          value={kpis.members}
          detail={`${kpis.payingInRange} new paying · ${RANGE_LABELS[range]}`}
          gradient={G.blue}
          icon="users"
        />
        <Kpi
          label="Monthly revenue (MRR)"
          value={money(Math.round(kpis.mrr))}
          detail={`ARR ${money(Math.round(kpis.arr))}`}
          gradient={G.purple}
          icon="pound"
        />
        <Kpi
          label="In free trial"
          value={kpis.trial}
          detail={`${kpis.conversionPct}% trial → paid`}
          gradient={G.orange}
          icon="gift"
        />
        <Kpi
          label="Average score"
          value={kpis.avgScore ?? "—"}
          detail={`From scored takes · ${RANGE_LABELS[range]}`}
          gradient={G.green}
          icon="trend"
        />
      </Grid>

      <Grid columns="2-1" className="mt-3.5">
        <Card>
          <CardHeader
            title="Store mix"
            note="Provider on active subscriptions"
          />
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {[
              ["Apple", stores.apple, C.teal],
              ["Google", stores.google, C.amber],
              ["Web", stores.web, C.sky],
              ["Manual / other", stores.other, C.purple],
            ].map(([label, value, color]) => (
              <div
                key={String(label)}
                className="rounded-[14px] p-2.5"
                style={{ background: `${color}14` }}
              >
                <div
                  className="text-[11.5px] font-extrabold"
                  style={{ color: String(color) }}
                >
                  {label}
                </div>
                <div className="text-[22px] font-extrabold">{value}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader
            title="Plans"
            note={`${kpis.monthly + kpis.yearly} paying`}
          />
          <div className="flex justify-center">
            <DonutChart
              parts={[
                ["Monthly", kpis.monthly, C.sky],
                ["Yearly", kpis.yearly, C.purple],
              ]}
              label="Monthly vs yearly"
            />
          </div>
          <Grid columns={2} className="mt-2.5">
            {[
              [`Monthly · £${pricing.monthlyGbp}`, kpis.monthly, C.sky],
              [`Yearly · £${pricing.yearlyGbp}`, kpis.yearly, C.purple],
            ].map(([label, value, color]) => (
              <div
                key={String(label)}
                className="rounded-[14px] p-2.5"
                style={{ background: `${color}14` }}
              >
                <div
                  className="text-[11.5px] font-extrabold"
                  style={{ color: String(color) }}
                >
                  {label}
                </div>
                <div className="text-[22px] font-extrabold">{value}</div>
              </div>
            ))}
          </Grid>
        </Card>
      </Grid>

      <Grid columns={4} className="mt-3.5">
        <StatCard
          label="New members this week"
          value={kpis.newRegs}
          detail="Profiles created in the last 7 days"
          detailClassName="text-teal"
        />
        <StatCard
          label="Trial → paid"
          value={`${kpis.conversionPct}%`}
          detail="Among known trial cohort"
          detailClassName="text-teal"
        />
        <StatCard
          label="Cancelled this week"
          value={kpis.canceledWeek}
          detail="Cancelled or set to cancel"
          detailClassName="text-[#C2401F]"
        />
        <StatCard
          label="GBP collected today"
          value={money(kpis.collectedToday)}
          detail="Successful transactions"
        />
      </Grid>

    </>
  );
}
