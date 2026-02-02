import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900">
        초등 영어와 AI 에듀테크
      </h1>
      <p className="mt-2 text-gray-600">
        청주교육대학교 영어교육과 3학년 · 2026학년도 1학기
      </p>
      <p className="mt-6 text-gray-600">
        강의 자료 다운로드와 과제 제출을 위해 로그인해 주세요.
      </p>
      <Link
        href="/login"
        className="mt-6 inline-block rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
      >
        로그인
      </Link>
    </main>
  );
}
