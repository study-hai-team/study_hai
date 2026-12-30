import Link from "next/link";

export default function HomePage() {
  return <section><h1>Study High</h1><p>강의자료와 연결되는 복습을 시작하세요.</p>
    <Link className="button" href="/account">내 계정 열기</Link></section>;
}
