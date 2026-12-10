/**
 * Create / upsert initial admin users and profiles in the connected project.
 *
 * Usage (PowerShell):
 *   $env:ADMIN_OWNER_EMAIL="prince@sayitwell.app"
 *   $env:ADMIN_OWNER_PASSWORD="..."
 *   $env:ADMIN_OWNER_NAME="Prince"
 *   $env:ADMIN_ADMIN_EMAIL="salam@sayitwell.app"
 *   $env:ADMIN_ADMIN_PASSWORD="..."
 *   $env:ADMIN_ADMIN_NAME="Salam"
 *   node scripts/bootstrap-admins.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i < 0) continue;
    const key = trimmed.slice(0, i);
    const value = trimmed.slice(i + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const admins = [
  {
    email: process.env.ADMIN_OWNER_EMAIL,
    password: process.env.ADMIN_OWNER_PASSWORD,
    full_name: process.env.ADMIN_OWNER_NAME || "Prince",
    role: "owner",
  },
  {
    email: process.env.ADMIN_ADMIN_EMAIL,
    password: process.env.ADMIN_ADMIN_PASSWORD,
    full_name: process.env.ADMIN_ADMIN_NAME || "Salam",
    role: "admin",
  },
].filter((a) => a.email);

if (!admins.length) {
  console.error(
    "Set ADMIN_OWNER_EMAIL and/or ADMIN_ADMIN_EMAIL",
  );
  process.exit(1);
}

async function upsertAdmin(entry) {
  const email = entry.email.trim().toLowerCase();
  const list = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (list.error) throw list.error;

  let user = list.data.users.find((u) => u.email?.toLowerCase() === email);

  if (!user) {
    if (!entry.password) {
      throw new Error(`Set a password to create the missing Auth user ${email}`);
    }

    const created = await supabase.auth.admin.createUser({
      email,
      password: entry.password,
      email_confirm: true,
      user_metadata: {
        display_name: entry.full_name,
        full_name: entry.full_name,
        is_admin: true,
      },
      app_metadata: { admin_role: entry.role },
    });
    if (created.error) throw created.error;
    user = created.data.user;
    console.log(`Created auth user ${email}`);
  } else {
    const updated = await supabase.auth.admin.updateUserById(user.id, {
      password: entry.password,
      email_confirm: true,
      user_metadata: {
        ...user.user_metadata,
        display_name: entry.full_name,
        full_name: entry.full_name,
        is_admin: true,
      },
      app_metadata: { ...user.app_metadata, admin_role: entry.role },
    });
    if (updated.error) throw updated.error;
    console.log(`Updated auth user ${email}`);
  }

  const { data: profile, error: profileLookupError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (profileLookupError) throw profileLookupError;

  const updatedAt = new Date().toISOString();
  const profileResult = profile
    ? await supabase
        .from("profiles")
        .update({ display_name: entry.full_name, updated_at: updatedAt })
        .eq("id", user.id)
    : await supabase.from("profiles").insert({
        id: user.id,
        display_name: entry.full_name,
        avatar_url: null,
        timezone: "UTC",
        appearance: "Light",
        voice: "System",
        commit_mins: 5,
        autodel_policy: "Keep",
        signin_provider: "Email",
        onboarded: false,
        tips_dismissed: false,
        shuffle: 0,
        stripe_customer_id: null,
        created_at: updatedAt,
        updated_at: updatedAt,
      });

  if (profileResult.error) throw profileResult.error;
  console.log(`Upserted public.profiles row for ${email}`);
}

for (const entry of admins) {
  await upsertAdmin(entry);
}

console.log("Done.");
