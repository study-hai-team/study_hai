import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { authConfig } from "@/lib/supabase/config";

export async function GET(request: Request) {
  if (!authConfig()) redirect("/login?notice=setup");
  const code = new URL(request.url).searchParams.get("code");
  if (code) {
    const client = await createAuthClient(true);
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) redirect("/account");
  }
  // 다른 기기에서 메일을 연 경우 원래 브라우저의 인증 쿠키가 없다.
  redirect("/login?notice=emailLogin");
}
