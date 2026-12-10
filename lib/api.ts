import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth/session";
import { ZodError } from "zod";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, { status: 200, ...init });
}

export function jsonError(
  error: string,
  status = 400,
  code?: string,
  details?: unknown,
) {
  return NextResponse.json(
    { error, code, details },
    { status },
  );
}

export function handleRouteError(err: unknown) {
  if (err instanceof AuthError) {
    return jsonError(err.message, err.status, err.code);
  }
  if (err instanceof ZodError) {
    return jsonError("Validation failed", 400, "VALIDATION", err.flatten());
  }
  console.error(err);
  return jsonError("Internal server error", 500, "INTERNAL");
}
