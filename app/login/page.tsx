import Link from "next/link";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900">로그인</h1>
      <p className="mt-2 text-gray-600">
        교수자에게 전달받은 이메일과 비밀번호로 로그인하세요.
      </p>
      <LoginForm />
      <p className="mt-4 text-center text-sm text-gray-500">
        <Link href="/" className="text-indigo-600 hover:underline">
          홈으로 돌아가기
        </Link>
      </p>
    </main>
  );
}
