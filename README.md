# Study High · B 초기 설정

Next.js App Router와 TypeScript를 사용하는 팀 저장소의 웹 시작점. 이메일·비밀번호 가입과 로그인, Supabase 쿠키 세션 갱신, 로그인한 사용자만 열 수 있는 계정 화면이 들어 있다. B의 1월 4~5일 범위다. Node 24와 npm 기준이며 설치 버전은 package-lock.json에 고정했다.

## WSL 실행

WSL 홈 아래에 압축을 풀고 package.json이 있는 디렉터리에서 실행한다. nvm 사용자는 먼저 `nvm install`과 `nvm use`로 .nvmrc를 적용한다. Node 24가 설치돼 있으면 이 과정은 생략한다.

```bash
npm ci
cp .env.example .env.local
```

C가 만든 개발용 Supabase 프로젝트의 Connect에서 Project URL과 publishable key를 복사해 .env.local에 채운다. 회원가입·로그인에는 이 두 값으로 충분하다. Supabase secret key, AI 키, R2 키는 각각 필요한 서버 기능을 연결할 때 서버 환경변수로 추가한다. .env.local은 Git에서 제외된다.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

```bash
npm run dev
```

http://localhost:3000/login 에서 시작한다. 환경변수를 편집한 뒤 개발 서버를 재시작한다. 키가 비어 있으면 로그인 양식이 비활성화된다.

## Supabase 설정과 가입 확인

1. Authentication에서 Email 공급자와 신규 가입을 활성화하고, 메일 인증을 사용할 때는 Confirm email을 켠다.
2. URL Configuration에서 개발 프로젝트의 Site URL을 http://localhost:3000 으로 설정하고 Redirect URLs에 http://localhost:3000/auth/callback 을 추가한다.
3. 기본 Confirm signup 메일의 확인 링크를 사용한다. 가입한 브라우저로 링크를 열면 /auth/callback이 코드를 세션으로 교환하고 /account로 이동한다. 다른 기기에서 링크를 열어 이메일만 인증된 경우 원래 브라우저에서 이메일·비밀번호로 로그인한다.
4. 초대 전 인증 메일 발송이 가능한 주소를 확인한다. 기본 메일 발송 서비스는 수신 대상과 횟수에 제한이 있다. 외부 테스트 참여자에게 발송할 때는 프로젝트의 SMTP 설정을 점검한다.

## Vercel 연결

팀 Git 저장소의 루트에 app/, lib/, package.json과 나머지 스타터 파일을 둔다. 이미 초기화한 팀 저장소가 있으면 기존 파일 차이를 먼저 검토해 병합한다.

- Vercel 대시보드에서 팀 저장소를 Import하고 Framework Preset을 Next.js, Root Directory를 레포 루트, Node.js를 24.x로 고른다.
- Preview와 Production에 각각 해당 Supabase URL과 publishable key를 넣고 배포한다. 이미 배포한 프로젝트에서 환경변수를 변경하면 새 배포에 적용한다.
- Supabase Redirect URLs에 팀이 사용할 배포 주소의 /auth/callback 전체 URL을 추가한다. 운영 프로젝트의 Site URL은 운영 주소로 지정한다.
- 팀 미리보기 주소를 고정해 쓰면 Vercel Preview 환경에 APP_URL을 그 주소로 명시한다. 개발·운영의 값은 따로 설정한다. APP_URL 미설정 시 로컬은 localhost:3000, Vercel Preview는 해당 배포 주소, Production은 프로젝트 운영 주소를 선택한다.
- Vercel 배포 권한과 Supabase 프로젝트 접근은 각 팀 계정에서 설정한다.

## 함께 확인할 것

```bash
npm run lint
npm run typecheck
npm run build
```

1. 시크릿 창에서 /account를 열면 /login으로 이동한다.
2. 가입 → 메일 확인 → /account → 새로고침 후에도 로그인 유지 → 로그아웃 순서로 확인한다.
3. 로그아웃 후 /account를 다시 열면 /login으로 이동해야 한다.

## 코드와 역할 경계

| 파일 | 용도 |
|---|---|
| app/login/actions.ts | 이메일 가입, 비밀번호 로그인, 로그아웃 |
| app/auth/callback/route.ts | 가입 확인 링크 처리 |
| proxy.ts | 요청 쿠키와 응답 쿠키에 갱신된 세션 전달 |
| lib/auth.ts | 페이지에서는 requireUserId(), 이후 Route Handler에서는 currentUserId() 결과를 확인하고 미인증 시 401 반환 |
| fixtures/handoff.json | A의 페이지 1개·발화 2개, C가 소비할 제출 답안 및 재평가 요청 예시 |

fixture는 로컬 논의용이다. 실제 DB에 넣는 시드나 확정 API 명세가 아니다. ID는 읽기 편한 예시 문자열이며, enum 값·선택지 인덱스 기준·확신도 척도·재평가 함수 인자는 C의 공통 타입 및 팀 API 명세에 맞춘다. 정답과 해설은 서버의 B→C 데이터이며 학생용 풀이 응답에서는 제외한다.

다음 B 작업은 fixture를 읽어 개념과 페이지별 노트를 생성하는 흐름이다. C의 마이그레이션이 준비되면 pages·segments·handwritings를 사용자 세션으로 읽고 concepts·concept_pages·notes에 저장한다. AI 전송 조건과 하루 사용 횟수는 실제 AI 호출 직전에 서버에서 확인한다.

공식 문서: https://nextjs.org/docs/app/getting-started/installation · https://supabase.com/docs/guides/auth/server-side/creating-a-client · https://supabase.com/docs/guides/auth/redirect-urls · https://supabase.com/docs/guides/auth/auth-smtp · https://vercel.com/docs/deployments/environments
