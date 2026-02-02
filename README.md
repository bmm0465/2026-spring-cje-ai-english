# 초등 영어와 AI 에듀테크

청주교육대학교 영어교육과 3학년 · 2026학년도 1학기 강의 웹사이트입니다.  
학생 로그인, 강의 자료 다운로드, 과제 제출 기능의 뼈대가 구성되어 있습니다.

## 기술 스택

- **프레임워크**: Next.js 16 (App Router, TypeScript, Turbopack)
- **스타일**: Tailwind CSS
- **인증/DB**: Supabase (Auth, DB, Storage)
- **배포**: Vercel

## 로컬 실행

### 요구 사항

- Node.js 20.9+
- npm

### 설정

1. 저장소 클론 후 의존성 설치:

   ```bash
   npm install
   ```

2. 환경 변수 설정:

   - `.env.local.example`을 참고해 `.env.local` 파일을 만듭니다.
   - Supabase 프로젝트 URL과 anon key(또는 publishable key)를 넣습니다.

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. 개발 서버 실행:

   ```bash
   npm run dev
   ```

   브라우저에서 [http://localhost:3000](http://localhost:3000) 으로 접속합니다.

## Vercel 배포

1. [Vercel](https://vercel.com)에 로그인 후, 이 저장소를 GitHub 등에 연결합니다.
2. **New Project**에서 이 레포를 import합니다.
3. **Environment Variables**에 다음을 추가합니다:
   - `NEXT_PUBLIC_SUPABASE_URL`: Supabase 프로젝트 URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon public key (또는 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
4. **Deploy**를 실행합니다.  
   Next.js 프로젝트이므로 빌드/출력 설정은 기본값을 사용하면 됩니다.

## Supabase 설정

1. [Supabase](https://supabase.com)에서 프로젝트를 생성합니다.
2. **Project Settings** → **API**에서 **Project URL**과 **anon public** key를 복사해 `.env.local` 및 Vercel 환경 변수에 넣습니다.
3. 마이그레이션: `supabase/migrations/` 폴더의 SQL을 Supabase SQL Editor에서 **순서대로** 실행합니다.  
   - `00001_profiles.sql`: 프로필 테이블  
   - `00002_presentation_teams.sql`: 발표 팀·단원용 테이블 및 `profiles.role` 추가  
   - `00003_seed_textbook_units.sql`: 3·4·5·6학년 교과서 단원 시드 데이터  
4. **교수자 계정 지정**: 발표 팀 구성·추첨은 교수자만 가능합니다. Supabase SQL Editor에서 다음 중 하나를 실행합니다:
   
   ```sql
   -- UUID로 지정
   UPDATE public.profiles SET role = 'instructor' WHERE id = '교수자_계정_uuid';
   
   -- 또는 이메일로 지정
   UPDATE public.profiles SET role = 'instructor' WHERE email = '교수자@이메일';
   ```

## 교수자용: 학생 계정 미리 만들기

학생 계정은 **회원가입 페이지 없이**, 교수자가 Supabase에서 미리 생성한 뒤 학생에게 전달하는 방식입니다.

1. Supabase 대시보드 → **Authentication** → **Users**로 이동합니다.
2. **Add user** → **Create new user**를 선택합니다.
3. **Email**과 **Password**를 입력한 뒤 생성합니다.
4. (선택) **Confirm email**을 끄면 이메일 인증 없이 로그인할 수 있습니다.  
   **Authentication** → **Providers** → **Email**에서 **Confirm email** 설정을 확인합니다.
5. 생성한 **이메일**과 **비밀번호**를 학생에게 전달합니다.  
   학생은 사이트 **로그인** 페이지에서 해당 정보로 로그인합니다.

## 라우팅 구조

| 경로 | 설명 |
|------|------|
| `/` | 홈 (과목 소개, 로그인 링크) |
| `/login` | 로그인 (이메일/비밀번호) |
| `/dashboard` | 대시보드 (로그인 후) |
| `/dashboard/materials` | 강의 자료 (플레이스홀더) |
| `/dashboard/assignments` | 과제 (플레이스홀더) |
| `/dashboard/presentations` | 발표 팀·단원 (팀 구성, 중간/기말 단원 추첨) |

`/dashboard` 이하는 로그인한 사용자만 접근할 수 있습니다.

## 라이선스

Private. 청주교육대학교 강의용입니다.
