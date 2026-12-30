import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { authConfig } from "@/lib/supabase/config";
import { login, signup } from "./actions";

const messages: Record<string, string> = {
  login: "로그인하지 못했습니다. 이메일과 비밀번호, 이메일 인증 여부를 확인하세요.",
  signup: "가입 요청을 처리하지 못했습니다. 비밀번호 조건이나 메일 발송 한도를 확인하세요.",
  checkEmail: "가입 가능한 주소라면 확인 메일이 발송됩니다. 받은편지함에서 가입 확인 링크를 열어 주세요.",
  emailLogin: "이메일 확인 링크를 연 뒤에는 가입한 비밀번호로 로그인할 수 있습니다. 인증이 끝나지 않았다면 메일을 다시 확인하세요.",
  setup: "Supabase 연결 설정이 필요합니다.",
};

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ mode?: string; notice?: string }>;
}) {
  if (await currentUserId()) redirect("/account");
  const { mode, notice } = await searchParams;
  const register = mode === "signup";
  const title = register ? "회원가입" : "로그인";
  const ready = Boolean(authConfig());
  return <section><h1>{title}</h1>
    {!ready && <p role="status">로그인을 준비 중입니다. 개발 환경에서는 .env.local에 Supabase URL과 publishable key를 입력하세요.</p>}
    {notice && Object.hasOwn(messages, notice) && <p role="alert">{messages[notice]}</p>}
    <form action={register ? signup : login}>
      <label>이메일<input type="email" name="email" autoComplete="email" required /></label>
      <label>비밀번호<input type="password" name="password" autoComplete={register ? "new-password" : "current-password"} required /></label>
      <button disabled={!ready}>{title}</button>
    </form>
    <div className="links">
      <Link href={register ? "/login" : "/login?mode=signup"}>{register ? "로그인으로" : "회원가입"}</Link>
    </div>
  </section>;
}
