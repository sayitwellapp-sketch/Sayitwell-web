"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { ChartAxis } from "@/components/charts/line-chart";
import { Icon } from "@/components/icons";
import {
  Button,
  Card,
  CardHeader,
  Grid,
  Kpi,
  Note,
  PageHeader,
  Pill,
  RangeSelector,
  StatCard,
  Tag,
  useToast,
  type RangeKey,
} from "@/components/ui";
import { C, G } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { AiPayload, FairnessRow } from "@/lib/data/ai";
import { money } from "@/lib/format";
import { chartAxisLabels } from "@/lib/labels";
import { useEffect, useMemo, useState, useTransition } from "react";

export function AiClient({ data }: { data: AiPayload }) {
  const [current, setCurrent] = useState(data);
  const [range, setRange] = useState<RangeKey>(data.range);
  const [reviews, setReviews] = useState(data.reviews);
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const toast = useToast();
  const { kpis } = current;

  useEffect(() => {
    if (range === current.range) return;
    let cancelled = false;
    startTransition(async () => {
      try {
        const next = await apiJson<AiPayload>(`/api/admin/ai?range=${range}`);
        if (!cancelled) {
          setCurrent(next);
          setReviews(next.reviews);
        }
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

  const remaining = useMemo(
    () => reviews.filter((r) => !r.reviewed).length,
    [reviews],
  );
  const reviewedCount = reviews.length - remaining;
  const fairCount = reviews.filter((r) => r.reviewed && r.fair === true).length;
  const unfairCount = reviews.filter(
    (r) => r.reviewed && r.fair === false,
  ).length;

  async function markFairness(row: FairnessRow, fair: boolean) {
    setBusyId(row.id);
    try {
      const updated = await apiJson<FairnessRow>(
        `/api/admin/ai/fairness/${row.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ fair }),
        },
      );
      setReviews((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, ...updated } : r)),
      );
      toast(
        fair
          ? "Marked fair"
          : "Marked unfair · added to the rules review list",
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save review");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="AI quality & cost"
        subtitle="Is the feedback fair, fast and affordable?"
        actions={
          <>
            <RangeSelector value={range} onChange={setRange} />
            <Pill>
              <Icon name="brain" size={15} style={{ color: C.purple }} />
              Rules {data.settings.rules} · {data.settings.model}
            </Pill>
          </>
        }
      />

      <Grid columns={4}>
        <Kpi
          label="Takes analysed today"
          value={kpis.takesToday}
          detail={`${kpis.activeMembers} active members`}
          gradient={G.blue}
          icon="mic"
        />
        <Kpi
          label="AI cost per member"
          value={money(kpis.costPerMember)}
          detail={`for selected period · they pay ${money(kpis.revenuePerMember)}`}
          gradient={G.purple}
          icon="pound"
        />
        <Kpi
          label="Cost today"
          value={money(kpis.costToday)}
          detail="Under the £25 daily cap"
          gradient={G.orange}
          icon="trend"
        />
        <Kpi
          label="Fairness left"
          value={remaining}
          detail={`${reviewedCount} reviewed this batch`}
          gradient={G.green}
          icon="check"
        />
      </Grid>

      <Grid columns="1-2" className={`mt-3.5 ${pending ? "opacity-70 transition-opacity" : ""}`}>
        <Card>
          <CardHeader title="Fairness reviews" note="This batch" />
          <Grid columns={2}>
            <StatCard
              label="Reviewed"
              value={reviewedCount}
              detail="This batch"
            />
            <StatCard
              label="Remaining"
              value={remaining}
              detail="Still to mark"
            />
            <StatCard
              label="Marked fair"
              value={fairCount}
              detail="Looks right"
              detailClassName="text-teal"
            />
            <StatCard
              label="Marked unfair"
              value={unfairCount}
              detail="Needs rules review"
              detailClassName="text-[#C2401F]"
            />
          </Grid>
          <Note className="mt-2.5">
            Weekly sample from members who allowed review.
          </Note>
        </Card>
        <Card>
          <CardHeader
            title="AI cost per day"
            action={
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["Deepgram (speech to text)", C.sky],
                    ["OpenAI (scoring)", C.purple],
                    ["Coach voice", C.orange],
                  ] as const
                ).map(([label, color]) => (
                  <Tag key={label} color={color}>
                    {label}
                  </Tag>
                ))}
              </div>
            }
          />
          <BarChart
            values={current.costSeries.map((c) => [c.stt, c.ai, c.tts])}
            colors={[C.sky, C.purple, C.orange]}
            height={200}
          />
          <ChartAxis labels={chartAxisLabels(current.days)} />
          <Grid columns={3} className="mt-3">
            <StatCard
              label="Deepgram · selected range"
              value={money(Math.round(current.rangeTotals.stt))}
              detail="Speech to text"
            />
            <StatCard
              label="OpenAI · selected range"
              value={money(Math.round(current.rangeTotals.ai))}
              detail="Scoring and plans"
            />
            <StatCard
              label="Voice · selected range"
              value={money(Math.round(current.rangeTotals.tts))}
              detail="Cached repeats are free"
            />
          </Grid>
        </Card>
      </Grid>

      <Card className="mt-3.5">
        <CardHeader
          title={
            <div>
              <h3 className="text-[15px] font-bold">Weekly fairness review</h3>
              <Note>
                Random takes from members who allowed it. Mark each one fair or
                unfair.
              </Note>
            </div>
          }
          action={
            <Tag style={{ background: "#7B5CF01c", color: "var(--purple)" }}>
              {remaining} left this week
            </Tag>
          }
        />
        <Grid columns={2}>
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-line p-3.5 transition-opacity"
              style={{ opacity: r.reviewed ? 0.45 : 1 }}
            >
              <div className="flex items-center justify-between">
                <Tag style={{ background: "#003CFA14", color: "var(--blue)" }}>
                  {r.category}
                </Tag>
                <b className="text-lg">{r.score}</b>
              </div>
              <div className="mt-2 font-extrabold">“{r.question}”</div>
              <Note className="mt-1 italic">{r.transcript}</Note>
              <div className="mt-2 text-[13px]">
                <b>Headline:</b> {r.headline}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="bg-teal"
                  disabled={r.reviewed || busyId === r.id}
                  onClick={() => void markFairness(r, true)}
                >
                  <Icon name="check" size={14} strokeWidth={3} />
                  Fair
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={r.reviewed || busyId === r.id}
                  onClick={() => void markFairness(r, false)}
                >
                  Unfair
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast(
                      "Transcript and feedback opened (recording stays locked)",
                    )
                  }
                >
                  Open
                </Button>
              </div>
            </div>
          ))}
        </Grid>
      </Card>
    </>
  );
}
