"use client";

import { Icon } from "@/components/icons";
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Grid,
  Note,
  PageHeader,
  SearchInput,
  StatCard,
  Switch,
  Table,
  TableWrap,
  Tag,
  Td,
  Th,
  Tr,
  useToast,
} from "@/components/ui";
import { AVATAR_COLORS, C } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { MembersPageData } from "@/lib/data/members";
import { PLAN_LABEL, STORE_LABEL } from "@/lib/labels";
import type { MemberPlan, MemberRow, Paginated } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";

const planColor: Record<MemberPlan, string> = {
  yearly: C.purple,
  monthly: C.sky,
  trial: C.amber,
  lapsed: "#8D9AB0",
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function MembersClient({ data }: { data: MembersPageData }) {
  const [q, setQ] = useState("");
  const [members, setMembers] = useState(data.members.items);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savingTest, setSavingTest] = useState(false);
  const toast = useToast();

  const selected = members.find((u) => u.id === selectedId) ?? null;

  useEffect(() => {
    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      const params = new URLSearchParams({ pageSize: "100" });
      if (q.trim()) params.set("q", q.trim());
      try {
        const result = await apiJson<Paginated<MemberRow>>(
          `/api/admin/members?${params.toString()}`,
        );
        if (!cancelled) setMembers(result.items);
      } catch (err) {
        if (!cancelled) {
          toast(err instanceof Error ? err.message : "Could not search members");
        }
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [q, toast]);

  const list = useMemo(
    () =>
      members.filter(
        (u) =>
          !q ||
          (u.full_name + u.email).toLowerCase().includes(q.toLowerCase()),
      ),
    [members, q],
  );

  async function toggleTest(member: MemberRow, next: boolean) {
    setSavingTest(true);
    try {
      const updated = await apiJson<MemberRow>(
        `/api/admin/members/${member.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_test: next }),
        },
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, ...updated } : m)),
      );
      toast(
        next
          ? "Tagged as test · left out of numbers"
          : "Counted as a real member",
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update member");
    } finally {
      setSavingTest(false);
    }
  }

  return (
    <>
      <PageHeader title="Members" subtitle="People who use the app" />
      <PageHeader
        subtitle={`${list.length} shown · search by name or email`}
        actions={
          <>
            <SearchInput
              value={q}
              onChange={setQ}
              placeholder="Search members"
            />
            <Button
              variant="outline"
              onClick={() =>
                toast(
                  "CSV export started (emails hidden for Viewer role)",
                )
              }
            >
              <Icon name="download" size={15} />
              Export
            </Button>
          </>
        }
      />
      <TableWrap>
        <Table>
          <thead>
            <Tr>
              <Th>Member</Th>
              <Th>Plan</Th>
              <Th className="hide-m">Store</Th>
              <Th className="hide-m">Main goal</Th>
              <Th className="hide-m">Takes</Th>
              <Th className="hide-m">Score</Th>
              <Th>Last active</Th>
            </Tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <Tr
                key={u.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(u.id)}
              >
                <Td>
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={u.full_name}
                      background={
                        AVATAR_COLORS[
                          Math.abs(
                            u.id
                              .split("")
                              .reduce((a, c) => a + c.charCodeAt(0), 0),
                          ) % AVATAR_COLORS.length
                        ]
                      }
                    />
                    <div>
                      <b>{u.full_name}</b>
                      <Note>{u.email}</Note>
                    </div>
                  </div>
                </Td>
                <Td>
                  <Tag color={planColor[u.plan]}>{PLAN_LABEL[u.plan]}</Tag>
                </Td>
                <Td className="hide-m">
                  {u.store ? STORE_LABEL[u.store] : "—"}
                </Td>
                <Td className="hide-m">{u.main_goal ?? "—"}</Td>
                <Td className="hide-m">{u.takes}</Td>
                <Td className="hide-m">
                  <b>{u.score ?? "—"}</b>
                </Td>
                <Td>{u.last_active ?? "—"}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={
          selected ? (
            <div className="flex items-center gap-3">
              <Avatar name={selected.full_name} size={48} />
              <div>
                <h2 className="text-xl font-bold">{selected.full_name}</h2>
                <Note>
                  {selected.email} · ID {selected.id}
                </Note>
              </div>
            </div>
          ) : null
        }
      >
        {selected ? (
          <>
            <Grid columns={2}>
              <StatCard
                label="Plan"
                value={PLAN_LABEL[selected.plan]}
                detail={selected.is_test ? "Test account" : "Live member"}
              />
              <StatCard
                label="Store"
                value={selected.store ? STORE_LABEL[selected.store] : "—"}
                detail={`Joined ${formatDate(selected.joined_at)}`}
              />
              <StatCard
                label="Takes"
                value={selected.takes}
                detail={`Last active ${selected.last_active ?? "—"}`}
              />
              <StatCard
                label="Score now"
                value={selected.score ?? "—"}
                detail={`Streak ${selected.streak} days`}
              />
            </Grid>
            <Card className="p-3.5">
              <h3 className="text-[15px] font-bold">Main goal</h3>
              <Note className="mt-1">{selected.main_goal ?? "—"}</Note>
            </Card>
            <Card className="bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-3">
                <Icon name="lock" size={18} style={{ color: C.muted }} />
                <div>
                  <b>Recordings are locked</b>
                  <Note>
                    Open only if the member asks for help. Every opening is
                    logged.
                  </Note>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-2.5"
                onClick={() =>
                  toast(
                    "Access request logged · needs a support ticket number",
                  )
                }
              >
                Request access
              </Button>
            </Card>
            <div className="flex items-center justify-between rounded-[14px] border border-line p-3">
              <div>
                <b>Test account</b>
                <Note>Leave this account out of all numbers</Note>
              </div>
              <Switch
                label="Test account"
                checked={selected.is_test}
                onChange={(next) => {
                  if (!savingTest) void toggleTest(selected, next);
                }}
              />
            </div>
            <h3 className="text-[15px] font-bold">Actions</h3>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => toast("1 free month added · logged")}
            >
              <Icon name="gift" size={17} style={{ color: C.teal }} />
              Give a free month
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => toast("Streak restored · logged")}
            >
              <Icon name="flame" size={17} style={{ color: C.orange }} />
              Restore streak (app problem)
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() =>
                toast("Data export emailed to the member · logged")
              }
            >
              <Icon name="download" size={17} style={{ color: C.blue }} />
              Export their data (UK GDPR request)
            </Button>
            <Button
              variant="danger"
              className="justify-start"
              onClick={() => {
                if (
                  confirm(
                    "Delete this account and all recordings? This cannot be undone.",
                  )
                ) {
                  setSelectedId(null);
                  toast("Account deleted · logged");
                }
              }}
            >
              <Icon name="trash" size={17} style={{ color: "#C2401F" }} />
              Delete account and recordings
            </Button>
            <Note>
              Subscriptions are cancelled or refunded by the member in Apple,
              Google or Stripe. Changes here never charge anyone.
            </Note>
          </>
        ) : null}
      </Drawer>
    </>
  );
}
