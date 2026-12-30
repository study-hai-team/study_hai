import "server-only";
import { redirect } from "next/navigation";
import { authConfig } from "./supabase/config";
import { createAuthClient } from "./supabase/server";

export async function currentUserId(): Promise<string | null> {
  if (!authConfig()) return null;
  const client = await createAuthClient();
  const { data, error } = await client.auth.getClaims();
  return !error && typeof data?.claims.sub === "string" ? data.claims.sub : null;
}

export async function requireUserId(): Promise<string> {
  const id = await currentUserId();
  if (!id) redirect("/login");
  return id;
}
