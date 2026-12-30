import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authConfig } from "./config";

export async function createAuthClient(writeCookies = false) {
  const config = authConfig();
  if (!config) throw new Error("Supabase 환경변수 두 개를 설정하세요.");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        // 페이지를 렌더링할 때는 proxy가 세션을 갱신한다. Server Action은 직접 기록한다.
        if (writeCookies) {
          for (const { name, value, options } of values) jar.set(name, value, options);
        }
      },
    },
  });
}
