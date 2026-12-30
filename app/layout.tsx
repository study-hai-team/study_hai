import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Study High", description: "강의자료와 연결되는 복습" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>
    <header><nav aria-label="주 메뉴"><Link className="brand" href="/">Study High</Link><Link href="/account">내 계정</Link></nav></header>
    <main>{children}</main>
  </body></html>;
}
