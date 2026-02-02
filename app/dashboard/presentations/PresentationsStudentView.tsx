"use client";

type Team = {
  id: string;
  period: string;
  name: string | null;
  members: { id: string; email: string | null; display_name: string | null }[];
};

type Draw = {
  period: string;
  drawn_at: string;
  unit: { grade: number; unit_number: number; title: string } | null;
};

type Props = {
  team: Team | null;
  draws: Draw[];
};

export function PresentationsStudentView({ team, draws }: Props) {
  if (!team) {
    return (
      <main>
        <h1 className="text-2xl font-bold text-gray-900">발표 팀·단원</h1>
        <p className="mt-4 text-gray-600">
          아직 배정된 팀이 없습니다. 교수자에게 문의해 주세요.
        </p>
      </main>
    );
  }

  const midDraw = draws.find((d) => d.period === "mid");
  const finalDraw = draws.find((d) => d.period === "final");

  return (
    <main>
      <h1 className="text-2xl font-bold text-gray-900">발표 팀·단원</h1>
      <p className="mt-2 text-gray-600">내 팀과 추첨된 단원을 확인할 수 있습니다.</p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">내 팀</h2>
        <p className="mt-2 text-gray-700">
          {team.name || "팀"} · {team.members.map((m) => m.display_name || m.email).join(", ")}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">추첨 결과</h2>
        <div className="mt-4 space-y-4">
          <div className="rounded border border-gray-200 bg-gray-50 p-4">
            <h3 className="font-medium text-gray-800">중간 발표 (3·5학년)</h3>
            {midDraw?.unit ? (
              <p className="mt-2 text-gray-700">
                {midDraw.unit.grade}학년 {midDraw.unit.unit_number}단원: {midDraw.unit.title}
              </p>
            ) : (
              <p className="mt-2 text-gray-500">아직 추첨되지 않았습니다.</p>
            )}
          </div>
          <div className="rounded border border-gray-200 bg-gray-50 p-4">
            <h3 className="font-medium text-gray-800">기말 발표 (4·6학년)</h3>
            {finalDraw?.unit ? (
              <p className="mt-2 text-gray-700">
                {finalDraw.unit.grade}학년 {finalDraw.unit.unit_number}단원: {finalDraw.unit.title}
              </p>
            ) : (
              <p className="mt-2 text-gray-500">아직 추첨되지 않았습니다.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
