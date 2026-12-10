"use client";

import { Icon } from "@/components/icons";
import {
  Grid,
  Note,
  PageHeader,
  Pill,
  StatCard,
  Table,
  TableWrap,
  Tag,
  Td,
  Th,
  Tr,
  useToast,
} from "@/components/ui";
import { C } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { SupportMessage, SupportPayload } from "@/lib/data/support";
import type { SupportStatus } from "@/lib/types";
import { useMemo, useState } from "react";

const typeColor: Record<string, string> = {
  Feedback: C.purple,
  Bug: C.coral,
  Billing: C.amber,
};

const STATUS_CYCLE: SupportStatus[] = ["new", "open", "done"];

const STATUS_LABEL: Record<SupportStatus, string> = {
  new: "New",
  open: "Open",
  done: "Solved",
};

function nextStatus(current: SupportStatus): SupportStatus {
  const i = STATUS_CYCLE.indexOf(current);
  return STATUS_CYCLE[(i + 1) % STATUS_CYCLE.length];
}

export function SupportClient({ data }: { data: SupportPayload }) {
  const toast = useToast();
  const [messages, setMessages] = useState(data.messages);
  const [busyId, setBusyId] = useState<string | null>(null);

  const kpis = useMemo(
    () => ({
      neu: messages.filter((m) => m.status === "new").length,
      open: messages.filter((m) => m.status === "open").length,
      solvedWeek: messages.filter((m) => m.status === "done").length,
    }),
    [messages],
  );

  async function cycleStatus(row: SupportMessage) {
    const status = nextStatus(row.status);
    setBusyId(row.id);
    try {
      const updated = await apiJson<SupportMessage>(
        `/api/admin/support/${row.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      setMessages((prev) =>
        prev.map((m) => (m.id === row.id ? { ...m, ...updated } : m)),
      );
      toast(
        status === "new"
          ? "Marked new"
          : status === "open"
            ? "Opened · reply by email from help@sayitwell.app"
            : "Marked solved",
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Support"
        subtitle="Messages from the app’s “Give feedback” screen"
        actions={
          <Pill>
            <Icon name="shield" size={15} style={{ color: C.teal }} />
            Open + new: <b>{kpis.neu + kpis.open}</b>
          </Pill>
        }
      />

      <Grid columns={3} className="mb-3.5">
        <StatCard label="New" value={kpis.neu} detail="Reply within 24 hours" />
        <StatCard label="Open" value={kpis.open} detail="In progress" />
        <StatCard
          label="Solved"
          value={kpis.solvedWeek}
          detail="Marked done"
          detailClassName="text-teal"
        />
      </Grid>

      <TableWrap>
        <Table>
          <thead>
            <Tr>
              <Th>Type</Th>
              <Th>From</Th>
              <Th>Message</Th>
              <Th className="hide-m">When</Th>
              <Th>Status</Th>
            </Tr>
          </thead>
          <tbody>
            {messages.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <Tag color={typeColor[row.type] ?? C.blue}>{row.type}</Tag>
                </Td>
                <Td>
                  <b>{row.from_name}</b>
                </Td>
                <Td>{row.message}</Td>
                <Td className="hide-m whitespace-nowrap">{row.when_label}</Td>
                <Td>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    className="inline-flex items-center rounded-full px-2.5 py-[3px] text-[11.5px] font-extrabold disabled:opacity-60"
                    style={{
                      background:
                        row.status === "new"
                          ? "#003CFA1a"
                          : row.status === "open"
                            ? "#FFB5472a"
                            : "#1DB58F1f",
                      color:
                        row.status === "new"
                          ? C.blue
                          : row.status === "open"
                            ? "#9A6100"
                            : C.teal,
                    }}
                    onClick={() => void cycleStatus(row)}
                  >
                    {STATUS_LABEL[row.status]}
                  </button>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>

      <Note className="mt-3">
        <Icon name="lock" size={14} style={{ color: "#8D9AB0" }} />
        Takes marked “unsafe” are never shown here, only counted. The app shows
        the Samaritans and domestic abuse helpline messages straight away.
      </Note>
    </>
  );
}
