import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold text-gray-900">
          초등 영어와 AI 에듀테크
        </Link>
        <p className="text-sm text-gray-500">청주교육대학교 영어교육과 3학년</p>
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-gray-600 hover:text-gray-900"
          >
            홈
          </Link>
          {user ? (
            <Link
              href="/dashboard"
              className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              대시보드
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              로그인
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
