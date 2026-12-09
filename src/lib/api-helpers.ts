import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./firebase-admin";

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    const first = err.errors[0];
    return NextResponse.json(
      { error: first ? `${first.path.join(".")}: ${first.message}` : "Invalid input" },
      { status: 400 }
    );
  }
  if (err instanceof Error) {
    const isConfig =
      err.message.includes("MONGODB_URI") || err.message.includes("not configured");
    return NextResponse.json(
      { error: err.message },
      { status: isConfig ? 503 : 500 }
    );
  }
  return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
}
