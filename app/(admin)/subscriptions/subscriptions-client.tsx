"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { ChartAxis } from "@/components/charts/line-chart";
import { Icon, type IconName } from "@/components/icons";
import {
  Button,
  Card,
  CardHeader,
  Grid,
  Kpi,
  LiveDot,
  Note,
  PageHeader,
  Pill,
  ProgressBar,
  RangeSelector,
  StatCard,
  Table,
  TableWrap,
  Tag,
  Td,
  Th,
  Tr,
  useToast,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { SubscriptionsPayload } from "@/lib/data/subscriptions";
import { money } from "@/lib/format";
import { STORE_LABEL, chartAxisLabels } from "@/lib/labels";
import { useEffect, useState, useTransition } from "react";

const FUNNEL_NOTE: Record<RangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "12m": "Last 12 months",
};

export function SubscriptionsClient({
  data: initial,
}: {
  data: SubscriptionsPayload;
}) {
  const [data, setData] = useState(initial);
  const [range, setRange] = useState<RangeKey>(initial.range ?? "30d");
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const { kpis, stores, funnel, churn, pricing } = data;
  const tot = Math.max(1, stores.apple + stores.google + stores.web);

  useEffect(() => {
    if (range === data.range) return;
    let cancelled = false;
    startTransition(async () => {
      try {
        const next = await apiJson<SubscriptionsPayload>(
          `/api/admin/subscriptions?range=${range}`,
        );
        if (!cancelled) setData(next);
      } catch (err) {
        if (!cancelled) {
          toast(err instanceof Error ? err.message : "Failed to load range");
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [range, data.range, toast]);

  const storeRows: {
    label: string;
    value: number;
    color: string;
    icon: IconName;
    fee: string;
  }[] = [
    {
      label: "Apple App Store",
      value: stores.apple,
      color: "#061433",
      icon: "apple",
      fee: "15% fee (Small Business Program)",
    },
    {
      label: "Google Play",
      value: stores.google,
      color: C.green,
      icon: "android",
      fee: "15% fee",
    },
    {
      label: "Web (Stripe)",
      value: stores.web,
      color: C.purple,
      icon: "web",
      fee: "About 1.5% + 20p fee",
    },
  ];

  const funnelRows = [
    ["Trials started", funnel.started, C.sky],
    ["Still in trial", funnel.still, C.amber],
    ["Became paying", funnel.becamePaying, C.green],
    ["Cancelled in trial", funnel.cancelledInTrial, C.coral],
  ] as const;

  return (
    <>
      <PageHeader
        title="Subscriptions"
        subtitle="Who is paying, how and through which store"
        actions={
          <>
            <RangeSelector value={range} onChange={setRange} />
            <Pill>
              <LiveDot />
              Stripe (web) · Apple / Google via RevenueCat soon
            </Pill>
          </>
        }
      />

      <Grid columns={4} className={pending ? "opacity-70 transition-opacity" : ""}>
        <Kpi
          label="MRR (before fees)"
          value={money(Math.round(kpis.mrr))}
          detail='After fees: “after fees” view comes next update'
          gradient={G.purple}
          icon="pound"
        />
        <Kpi
          label="ARR"
          value={money(Math.round(kpis.arr))}
          detail="MRR × 12"
          gradient={G.navy}
          icon="trend"
        />
        <Kpi
          label="Monthly members"
          value={kpis.monthly}
          detail={`£${pricing.monthlyGbp} a month`}
          gradient={G.sky}
          icon="card"
        />
        <Kpi
          label="Yearly members"
          value={kpis.yearly}
          detail={`£${pricing.yearlyGbp} a year`}
          gradient={G.blue}
          icon="card"
        />
      </Grid>

      <Grid columns={3} className="mt-3.5">
        <Card>
          <CardHeader title="By store" />
          {storeRows.map((row) => (
            <div key={row.label} className="mb-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Icon name={row.icon} size={17} style={{ color: row.color }} />
                  <b>{row.label}</b>
                </span>
                <b>{row.value}</b>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={(row.value / tot) * 100} color={row.color} />
              </div>
              <Note className="mt-1">{row.fee}</Note>
            </div>
          ))}
        </Card>
        <Card>
          <CardHeader title="Trial funnel" note={FUNNEL_NOTE[range]} />
          {funnelRows.map(([label, value, color]) => (
            <div key={label} className="mb-3">
              <div className="flex items-center justify-between">
                <b>{label}</b>
                <b style={{ color }}>{value}</b>
              </div>
              <div className="mt-1.5">
                <ProgressBar
                  value={(value / Math.max(1, funnel.started)) * 100}
                  color={color}
                />
              </div>
            </div>
          ))}
          <Note>
            Trial → paid:{" "}
            <b className="text-teal">{kpis.conversionPct}%</b> of finished
            trials
          </Note>
        </Card>
        <Card>
          <CardHeader title="Churn and refunds" note="This month" />
          <StatCard
            label="Cancellations"
            value={churn.cancellations}
            detail={`${churn.cancelPct}% of members`}
            detailClassName="text-[#C2401F]"
          />
          <div className="h-2.5" />
          <StatCard
            label="In free trial"
            value={kpis.trial}
            detail="Currently on trial plan"
          />
          <div className="h-2.5" />
          <StatCard
            label="Cancelled this week"
            value={kpis.cancelWeek}
            detail="From live subscription rows"
            detailClassName="text-[#C2401F]"
          />
        </Card>
      </Grid>

      <Card className="mt-3.5">
        <CardHeader
          title="New paying members per day"
          action={
            <div className="flex gap-2">
              <Tag color={C.sky}>Monthly</Tag>
              <Tag color={C.purple}>Yearly</Tag>
            </div>
          }
        />
        <BarChart
          values={data.newPayingBars}
          colors={[C.sky, C.purple]}
          height={170}
        />
        <ChartAxis labels={chartAxisLabels(data.days)} />
      </Card>

    </>
  );
}
