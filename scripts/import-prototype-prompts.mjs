import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd());

const dataPath = fileURLToPath(
  new URL("./prototype-prompts.json", import.meta.url),
);
const prompts = JSON.parse(await readFile(dataPath, "utf8"));

if (!Array.isArray(prompts) || prompts.length === 0) {
  throw new Error("The prototype prompt export is empty or invalid");
}

const ids = new Set();
for (const prompt of prompts) {
  if (
    typeof prompt.id !== "string" ||
    !prompt.id ||
    ids.has(prompt.id) ||
    typeof prompt.question !== "string" ||
    !prompt.question ||
    typeof prompt.category !== "string" ||
    !prompt.category ||
    !Number.isInteger(prompt.level) ||
    prompt.level < 1 ||
    prompt.level > 5 ||
    !Number.isInteger(prompt.seconds) ||
    prompt.seconds <= 0 ||
    !Array.isArray(prompt.hints) ||
    prompt.hints.length !== 4 ||
    prompt.hints.some((hint) => typeof hint !== "string" || !hint.trim())
  ) {
    throw new Error(`Invalid or duplicate prototype prompt: ${prompt.id}`);
  }
  ids.add(prompt.id);
}

if (process.argv.includes("--dry-run")) {
  console.info(`Validated ${prompts.length} prompts with four sub-prompts each.`);
  process.exit(0);
}

const url = process.env.APP_SUPABASE_URL;
const serviceRoleKey = process.env.APP_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  throw new Error(
    "Set APP_SUPABASE_URL and APP_SUPABASE_SERVICE_ROLE_KEY for the mobile database",
  );
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const rows = prompts.map((prompt) => ({ ...prompt, is_live: true }));
const { data, error } = await supabase
  .from("prompts")
  .upsert(rows, { onConflict: "id" })
  .select("id");

if (error) throw error;
if (data?.length !== prompts.length) {
  throw new Error(
    `Expected ${prompts.length} imported prompts, received ${data?.length ?? 0}`,
  );
}

console.info(
  `Imported ${data.length} live prompts and ${data.length * 4} sub-prompts into the mobile database.`,
);
