"use client";

import { Icon } from "@/components/icons";
import {
  Button,
  Drawer,
  Field,
  Grid,
  Note,
  PageHeader,
  SegmentedControl,
  Select,
  Switch,
  Table,
  TableWrap,
  TextArea,
  TextInput,
  Td,
  Th,
  Tr,
  useToast,
} from "@/components/ui";
import { C } from "@/lib/colors";
import { apiJson } from "@/lib/client-api";
import type { ContentPayload } from "@/lib/data/content";
import type { PromptRow } from "@/lib/types";
import { useMemo, useState } from "react";

type Tab = "prompts";

type PromptDraft = {
  question: string;
  category: string;
  level: number;
  seconds: number;
  is_live: boolean;
  opener: string;
  hints: string[];
  model_answer: string;
};

const CATS = [
  "All",
  "Interviews",
  "Meetings",
  "Pitching",
  "Feelings",
  "Storytelling",
  "Everyday",
  "Difficult",
  "Networking",
  "Confidence",
];

const emptyDraft = (): PromptDraft => ({
  question: "",
  category: "Interviews",
  level: 2,
  seconds: 45,
  is_live: false,
  opener: "",
  hints: ["", "", "", ""],
  model_answer: "",
});

function draftFromPrompt(p: PromptRow): PromptDraft {
  return {
    question: p.question,
    category: p.category,
    level: p.level,
    seconds: p.seconds,
    is_live: p.is_live,
    opener: p.opener ?? "",
    hints: Array.from({ length: 4 }, (_, index) => p.hints[index] ?? ""),
    model_answer: p.model_answer ?? "",
  };
}

export function ContentClient({ data }: { data: ContentPayload }) {
  const [tab, setTab] = useState<Tab>("prompts");
  const [cat, setCat] = useState("All");
  const [prompts, setPrompts] = useState(data.prompts);
  const [drawer, setDrawer] = useState<string | null>(null);
  const [draft, setDraft] = useState<PromptDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const uniqueCats = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set([...CATS.slice(1), ...prompts.map((p) => p.category)]),
      ),
    ],
    [prompts],
  );

  const list = useMemo(
    () => prompts.filter((p) => cat === "All" || p.category === cat),
    [prompts, cat],
  );

  const editing =
    drawer && drawer !== "new"
      ? (prompts.find((p) => p.id === drawer) ?? null)
      : null;

  function openEdit(p: PromptRow) {
    setDraft(draftFromPrompt(p));
    setDrawer(p.id);
  }

  function openNew() {
    setDraft(emptyDraft());
    setDrawer("new");
  }

  async function toggleLive(p: PromptRow, next: boolean) {
    try {
      const updated = await apiJson<PromptRow>(
        `/api/admin/content/prompts/${p.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_live: next }),
        },
      );
      setPrompts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, ...updated } : x)),
      );
      toast(next ? "Prompt is live" : "Prompt hidden from the app");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update prompt");
    }
  }

  async function savePrompt() {
    if (!draft.question.trim()) {
      toast("Question is required");
      return;
    }
    if (draft.hints.length !== 4 || draft.hints.some((hint) => !hint.trim())) {
      toast("Add all four sub-prompts");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        question: draft.question.trim(),
        category: draft.category,
        level: Number(draft.level),
        seconds: Number(draft.seconds),
        is_live: draft.is_live,
        opener: draft.opener || null,
        hints: draft.hints.map((hint) => hint.trim()),
        model_answer: draft.model_answer || null,
      };

      if (drawer === "new") {
        const created = await apiJson<PromptRow>("/api/admin/content/prompts", {
          method: "POST",
          body: JSON.stringify({
            id: `custom-${crypto.randomUUID()}`,
            ...payload,
          }),
        });
        setPrompts((prev) => [...prev, created]);
      } else if (drawer) {
        const updated = await apiJson<PromptRow>(
          `/api/admin/content/prompts/${drawer}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
        setPrompts((prev) =>
          prev.map((x) => (x.id === drawer ? { ...x, ...updated } : x)),
        );
      }
      setDrawer(null);
      toast("Prompt saved");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save prompt");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Content"
        subtitle="Change what the app says without a new app update"
        actions={
          <Button onClick={openNew}>
            <Icon name="plus" size={16} strokeWidth={2.6} />
            Add prompt
          </Button>
        }
      />

      <SegmentedControl
        className="mb-3.5"
        value={tab}
        onChange={setTab}
        options={[
          { value: "prompts", label: `Prompts (${prompts.length})` },
        ]}
      />

      {tab === "prompts" ? (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {uniqueCats.map((c) => (
              <button
                key={c}
                type="button"
                className={`rounded-full border px-[11px] py-1.5 text-[12.5px] font-extrabold transition-colors ${
                  cat === c
                    ? "border-blue bg-blue text-white"
                    : "border-line bg-white"
                }`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <TableWrap>
            <Table>
              <thead>
                <Tr>
                  <Th>Prompt</Th>
                  <Th className="hide-m">Category</Th>
                  <Th className="hide-m">Level</Th>
                  <Th className="hide-m">Time</Th>
                  <Th className="hide-m">Practised</Th>
                  <Th>Live</Th>
                  <Th />
                </Tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <Tr key={p.id}>
                    <Td>
                      <b>{p.question}</b>
                      <Note>{p.id}</Note>
                    </Td>
                    <Td className="hide-m">{p.category}</Td>
                    <Td className="hide-m">
                      {"●".repeat(p.level)}
                      <span className="text-[#D5DDE8]">
                        {"●".repeat(Math.max(0, 4 - p.level))}
                      </span>
                    </Td>
                    <Td className="hide-m">{p.seconds}s</Td>
                    <Td className="hide-m">{p.uses}</Td>
                    <Td>
                      <Switch
                        label="Toggle live"
                        checked={p.is_live}
                        onChange={(next) => void toggleLive(p, next)}
                      />
                    </Td>
                    <Td>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(p)}
                      >
                        <Icon name="edit" size={14} />
                        Edit
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <Note className="p-2.5">
              Showing {list.length} of {prompts.length} prompts.
            </Note>
          </TableWrap>
        </>
      ) : null}

      <Drawer
        open={!!drawer}
        onClose={() => setDrawer(null)}
        title={
          <h2 className="text-xl font-bold">
            {editing ? "Edit prompt" : "Add prompt"}
          </h2>
        }
      >
        <Field label="Question (what they ask)">
          <TextInput
            value={draft.question}
            onChange={(e) =>
              setDraft((d) => ({ ...d, question: e.target.value }))
            }
            placeholder="e.g. Tell me about a time you led a team."
          />
        </Field>
        <Grid columns={3}>
          <Field label="Category">
            <Select
              value={draft.category}
              onChange={(e) =>
                setDraft((d) => ({ ...d, category: e.target.value }))
              }
            >
              {uniqueCats
                .filter((c) => c !== "All")
                .map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Level">
            <Select
              value={draft.level}
              onChange={(e) =>
                setDraft((d) => ({ ...d, level: Number(e.target.value) }))
              }
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Seconds">
            <Select
              value={draft.seconds}
              onChange={(e) =>
                setDraft((d) => ({ ...d, seconds: Number(e.target.value) }))
              }
            >
              {[30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </Field>
        </Grid>
        <Field label='First line (“Need a first line?”)'>
          <TextInput
            value={draft.opener}
            onChange={(e) =>
              setDraft((d) => ({ ...d, opener: e.target.value }))
            }
            placeholder="e.g. One time that stands out is…"
          />
        </Field>
        {(
          [
            ["Reason", C.blue],
            ["Organise", C.sky],
            ["Own", C.teal],
            ["Move", C.purple],
          ] as const
        ).map(([step, color], index) => (
          <Field
            key={step}
            label={<span style={{ color }}>{step} hint</span>}
          >
            <TextInput
              value={draft.hints[index] ?? ""}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  hints: d.hints.map((hint, hintIndex) =>
                    hintIndex === index ? e.target.value : hint,
                  ),
                }))
              }
              placeholder={`Short hint for the ${step} tile`}
            />
          </Field>
        ))}
        <Field label="Model answer (40–90 words, R.O.O.M. order)">
          <TextArea
            rows={5}
            value={draft.model_answer}
            onChange={(e) =>
              setDraft((d) => ({ ...d, model_answer: e.target.value }))
            }
          />
        </Field>
        <div className="flex items-center justify-between rounded-[14px] border border-line p-3">
          <div>
            <b>Live in the app</b>
            <Note>Turn on when it’s checked</Note>
          </div>
          <Switch
            checked={draft.is_live}
            onChange={(next) => setDraft((d) => ({ ...d, is_live: next }))}
          />
        </div>
        <div className="flex gap-2">
          <Button disabled={saving} onClick={() => void savePrompt()}>
            Save
          </Button>
          <Button variant="outline" onClick={() => setDrawer(null)}>
            Cancel
          </Button>
        </div>
      </Drawer>
    </>
  );
}
