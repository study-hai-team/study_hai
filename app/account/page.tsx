import { requireUserId } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export const dynamic = "force-dynamic";
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireUserId();
  const { notice } = await searchParams;
  return <section><h1>내 계정</h1><p>로그인되었습니다.</p>
    {notice === "logout" && <p role="alert">로그아웃하지 못했습니다. 다시 시도하세요.</p>}
    <form action={logout}><button>로그아웃</button></form>
  </section>;
}
