export default function DashboardPage() {
  return (
    <main>
      <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
      <p className="mt-2 text-gray-600">
        강의 자료와 과제 메뉴를 이용해 주세요.
      </p>
      <ul className="mt-6 list-disc space-y-2 pl-6 text-gray-600">
        <li>
          <strong>강의 자료</strong>: 자료 목록 및 다운로드 (추후 구현)
        </li>
        <li>
          <strong>과제</strong>: 과제 목록 및 제출 (추후 구현)
        </li>
      </ul>
    </main>
  );
}
