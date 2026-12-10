"use client";

import { Icon } from "@/components/icons";
import {
  Button,
  Card,
  CardHeader,
  Field,
  Grid,
  Note,
  PageHeader,
  Switch,
  Table,
  TableWrap,
  Tag,
  Td,
  TextInput,
  Th,
  Tr,
  useToast,
} from "@/components/ui";
import { C } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type {
  AppSettingsRow,
  EmailAlertRow,
  TeamPayload,
} from "@/lib/data/team";
import type { AdminRole } from "@/lib/types";
import { useState } from "react";

const roleColor: Record<string, string> = {
  Owner: C.purple,
  Admin: C.blue,
  Support: C.teal,
  Viewer: "#56627A",
};

function roleLabel(role: AdminRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function TeamClient({ data }: { data: TeamPayload }) {
  const toast = useToast();
  const [settings, setSettings] = useState(data.settings);
  const [alerts, setAlerts] = useState(data.alerts);
  const [busy, setBusy] = useState(false);

  async function patchSettings(patch: Partial<AppSettingsRow>, label: string) {
    setBusy(true);
    try {
      const updated = await apiJson<AppSettingsRow>("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setSettings((s) => ({ ...s, ...updated }));
      const value = Object.values(patch)[0];
      toast(
        typeof value === "boolean"
          ? `${label}: ${value ? "on" : "off"} · logged`
          : `${label} updated · logged`,
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update settings");
    } finally {
      setBusy(false);
    }
  }

  async function toggleAlert(alert: EmailAlertRow) {
    try {
      const updated = await apiJson<EmailAlertRow>(
        `/api/admin/email-alerts/${alert.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ enabled: !alert.enabled }),
        },
      );
      setAlerts((prev) =>
        prev.map((a) => (a.id === alert.id ? { ...a, ...updated } : a)),
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update alert");
    }
  }

  return (
    <>
      <PageHeader
        title="Team & settings"
        subtitle="Who can see what, and the switches that control the app"
        actions={
          <Button
            onClick={() =>
              toast("Invite sent · they must set up two-step sign-in")
            }
          >
            <Icon name="plus" size={16} strokeWidth={2.6} />
            Invite
          </Button>
        }
      />

      <Grid columns="2-1">
        <TableWrap>
          <Table>
            <thead>
              <Tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th className="hide-m">2-step sign-in</Th>
                <Th className="hide-m">Last seen</Th>
              </Tr>
            </thead>
            <tbody>
              {data.team.map((member) => {
                const role = roleLabel(member.role);
                return (
                  <Tr key={member.id}>
                    <Td>
                      <b>{member.full_name}</b>
                      <Note>{member.email}</Note>
                    </Td>
                    <Td>
                      <Tag color={roleColor[role]}>{role}</Tag>
                    </Td>
                    <Td className="hide-m">
                      {member.two_factor_enabled ? (
                        <span className="font-extrabold text-teal">On</span>
                      ) : (
                        <span className="font-extrabold text-[#C2401F]">
                          Not set up · can’t sign in
                        </span>
                      )}
                    </Td>
                    <Td className="hide-m">{member.last_seen_label}</Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
        <Card>
          <h3 className="text-[15px] font-bold">What each role can do</h3>
          {(
            [
              ["Owner", "Everything, including team, prices text and switches"],
              ["Admin", "Everything except adding Owners"],
              ["Support", "Members (no export of the full list) and Support"],
              ["Viewer", "Numbers only: Overview, Subscriptions, Usage"],
            ] as const
          ).map(([role, detail]) => (
            <div key={role} className="mt-2.5">
              <Tag color={roleColor[role]}>{role}</Tag>
              <Note className="mt-1 text-[12.5px]">{detail}</Note>
            </div>
          ))}
        </Card>
      </Grid>

      <Grid columns={2} className="mt-3.5">
        <Card>
          <h3 className="mb-1 text-[15px] font-bold">App switches</h3>
          {(
            [
              [
                "ai_enabled",
                "AI feedback",
                "Off = takes are saved and analysed later; members see a short notice",
              ],
              [
                "drills_enabled",
                "20-second drills",
                "Hide the drill on the coaching line",
              ],
              ["voice_enabled", "Coach voice", 'Hide “Hear coach”'],
              ["maintenance", "Maintenance notice", "Shows a banner in the app"],
            ] as const
          ).map(([key, label, detail]) => (
            <div
              key={key}
              className="flex items-center justify-between border-b border-[#EEF2F7] py-3"
            >
              <div>
                <b>{label}</b>
                <Note>{detail}</Note>
              </div>
              <Switch
                label={label}
                checked={settings[key]}
                onChange={(next) => {
                  if (!busy) void patchSettings({ [key]: next }, label);
                }}
              />
            </div>
          ))}
          <Grid columns={2} className="mt-3">
            <Field label="Takes per member per day">
              <TextInput
                type="number"
                value={settings.take_limit}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    take_limit: Number(e.target.value) || s.take_limit,
                  }))
                }
                onBlur={() =>
                  void patchSettings(
                    { take_limit: settings.take_limit },
                    "Takes per day",
                  )
                }
              />
            </Field>
            <Field label="Drills per member per day">
              <TextInput
                type="number"
                value={settings.drill_limit}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    drill_limit: Number(e.target.value) || s.drill_limit,
                  }))
                }
                onBlur={() =>
                  void patchSettings(
                    { drill_limit: settings.drill_limit },
                    "Drills per day",
                  )
                }
              />
            </Field>
          </Grid>
        </Card>
        <Card>
          <h3 className="text-[15px] font-bold">AI versions</h3>
          {(
            [
              ["Rules", settings.rules_version, "From the AI instructions file"],
              [
                "Scoring model",
                settings.scoring_model,
                "Change only after the 18-item test passes",
              ],
              ["Speech to text", settings.stt_model, ""],
              ["Coach voice", settings.tts_voice, "Chosen by Prince"],
            ] as const
          ).map(([label, value, detail]) => (
            <div
              key={label}
              className="flex items-center justify-between border-b border-[#EEF2F7] py-2.5"
            >
              <div>
                <b>{label}</b>
                {detail ? <Note>{detail}</Note> : null}
              </div>
              <Tag style={{ background: "#7B5CF01a", color: "var(--purple)" }}>
                {value}
              </Tag>
            </div>
          ))}
          <div className="mt-3 flex items-center gap-2">
            <Icon name="lock" size={16} style={{ color: C.muted }} />
            <Note>
              API keys are never shown here. They live only in the server’s
              secret settings.
            </Note>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Icon name="pound" size={16} style={{ color: C.muted }} />
            <Note>
              Spending caps: OpenAI £25/day, Deepgram £25/day, set in each
              account.
            </Note>
          </div>
        </Card>
      </Grid>

      <Card className="mt-3.5">
        <CardHeader
          title={
            <div>
              <h3 className="text-[15px] font-bold">Email alerts</h3>
              <Note>
                Sent to prince@sayitwell.app and salam@sayitwell.app, straight
                away
              </Note>
            </div>
          }
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast("Test alert sent")}
            >
              <Icon name="bell" size={15} />
              Send a test
            </Button>
          }
        />
        <Grid columns={2}>
          {alerts.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-[14px] border border-line px-3 py-[11px]"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-[30px] w-[30px] items-center justify-center rounded-[10px]"
                  style={{
                    background: a.enabled ? "#FF6B4A1c" : "#EEF2F7",
                  }}
                >
                  <Icon
                    name={a.id.includes("daily") ? "chart" : "bell"}
                    size={15}
                    strokeWidth={2.3}
                    style={{ color: a.enabled ? C.coral : "#8D9AB0" }}
                  />
                </span>
                <div>
                  <b className="text-[13.5px]">{a.label}</b>
                  <Note>{a.description}</Note>
                </div>
              </div>
              <Switch
                label={a.label}
                checked={a.enabled}
                onChange={() => void toggleAlert(a)}
              />
            </div>
          ))}
        </Grid>
      </Card>

      <Card className="mt-3.5">
        <CardHeader
          title="Activity log"
          note="Every admin action, kept for 12 months"
        />
        <Table>
          <tbody>
            {data.activity.map((row) => (
              <Tr key={row.id}>
                <Td>
                  <b>{row.actor}</b>
                </Td>
                <Td>{row.action}</Td>
                <Td className="whitespace-nowrap text-soft">{row.when_label}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
