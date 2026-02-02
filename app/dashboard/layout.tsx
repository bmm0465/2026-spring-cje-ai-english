import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-8 flex gap-4 border-b border-gray-200 pb-4">
        <Link
          href="/dashboard"
          className="text-gray-600 hover:text-gray-900"
        >
          대시보드
        </Link>
        <Link
          href="/dashboard/materials"
          className="text-gray-600 hover:text-gray-900"
        >
          강의 자료
        </Link>
        <Link
          href="/dashboard/assignments"
          className="text-gray-600 hover:text-gray-900"
        >
          과제
        </Link>
        <Link
          href="/dashboard/presentations"
          className="text-gray-600 hover:text-gray-900"
        >
          발표 팀·단원
        </Link>
      </nav>
      {children}
    </div>
  );
}
