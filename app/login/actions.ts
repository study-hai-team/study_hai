"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { authConfig } from "@/lib/supabase/config";

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}
function checkConfig() {
  if (!authConfig()) redirect("/login?notice=setup");
}

export async function login(form: FormData) {
  checkConfig();
  const client = await createAuthClient(true);
  const { error } = await client.auth.signInWithPassword({
    email: field(form, "email").trim(), password: field(form, "password"),
  });
  if (error) redirect("/login?notice=login");
  redirect("/account");
}

export async function signup(form: FormData) {
  checkConfig();
  const client = await createAuthClient(true);
  const host = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
    : process.env.VERCEL_URL;
  const origin = process.env.APP_URL || (host ? "https://" + host : "http://localhost:3000");
  const { data, error } = await client.auth.signUp({
    options: { emailRedirectTo: new URL("/auth/callback", origin).href },
    email: field(form, "email").trim(), password: field(form, "password"),
  });
  if (error) redirect("/login?mode=signup&notice=signup");
  redirect(data.session ? "/account" : "/login?notice=checkEmail");
}

export async function logout() {
  checkConfig();
  const client = await createAuthClient(true);
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect("/account?notice=logout");
  redirect("/login");
}
