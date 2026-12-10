"use client";

import { DonutChart } from "@/components/charts/donut-chart";
import { Icon, type IconName } from "@/components/icons";
import {
  Card,
  CardHeader,
  Grid,
  Kpi,
  LiveDot,
  Note,
  PageHeader,
  Pill,
  RangeSelector,
  StatCard,
  Table,
  Tag,
  Td,
  Tr,
  useToast,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import type { OverviewPayload } from "@/lib/data/overview";
import { money } from "@/lib/format";
import { STORE_LABEL } from "@/lib/labels";
import { apiJson } from "@/lib/client-api";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

const RANGE_LABELS: Record<RangeKey, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
  "12m": "12 months",
};

const ICON_NAMES = new Set<string>([
  "home",
  "card",
  "chart",
  "brain",
  "users",
  "book",
  "inbox",
  "shield",
  "search",
  "x",
  "check",
  "lock",
  "pound",
  "flame",
  "trend",
  "mic",
  "clock",
  "gift",
  "download",
  "trash",
  "edit",
  "plus",
  "bell",
  "out",
  "warn",
  "apple",
  "web",
  "android",
]);

function iconFromString(name: string): IconName {
  return ICON_NAMES.has(name) ? (name as IconName) : "inbox";
}

export function OverviewClient({ data }: { data: OverviewPayload }) {
  const [current, setCurrent] = useState(data);
  const [range, setRange] = useState<RangeKey>(data.range);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const { kpis, events, attention, services, settings, pricing, stores } = current;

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

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle={`${today} · live Supabase data · test & admin accounts excluded`}
        actions={
          <>
            <RangeSelector value={range} onChange={setRange} />
            <Pill>
              <LiveDot />
              Stripe · live
            </Pill>
          </>
        }
      />

      <Card className="mb-3.5 flex flex-wrap items-center gap-3.5 px-3.5 py-2.5">
        <b className="text-[13px]">Service status</b>
        {services.map((svc) => (
          <span
            key={svc.name}
            className="flex items-center gap-1.5 text-[13px] font-bold"
            title={svc.note ?? undefined}
          >
            <LiveDot ok={svc.ok} />
            {svc.name}
          </span>
        ))}
        <Note className="ml-auto">
          Model {settings.aiModel} · rules {settings.aiRulesVersion}
          {settings.maintenance ? " · maintenance on" : ""}
        </Note>
      </Card>

      <Grid columns={4} className={pending ? "opacity-70 transition-opacity" : ""}>
        <Kpi
          label="Active members"
          value={kpis.activeMembers}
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
          detail="From scored takes · 30d"
          gradient={G.green}
          icon="trend"
        />
      </Grid>

      <Grid columns="2-1" className="mt-3.5">
        <Card>
          <CardHeader
            title="Store mix"
            note="Mobile billing is Stripe today; Apple/Google via RevenueCat later"
          />
          <div className="grid grid-cols-3 gap-2.5">
            {[
              ["Web (Stripe)", stores.web, C.sky],
              ["Apple", stores.apple, C.teal],
              ["Google", stores.google, C.amber],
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
          detail="Non-test registrations"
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
          detail="Period end in last 7 days"
          detailClassName="text-[#C2401F]"
        />
        <StatCard
          label="AI cost today"
          value={money(kpis.aiSpendToday)}
          detail={`Cap £${kpis.aiCap.toFixed(2)}`}
        />
      </Grid>

    </>
  );
}
