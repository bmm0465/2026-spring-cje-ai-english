"use client";

import { useState } from "react";
import {
  setUseSameTeamsForFinal,
  runMidLottery,
  runFinalLottery,
  deleteDrawsForPeriod,
  createTeam,
  updateTeam,
  deleteTeam,
  getStudentsForPicker,
} from "@/lib/actions/presentations";
import { TeamForm } from "./TeamForm";

type TeamWithMembers = {
  id: string;
  period: "mid" | "final";
  name: string | null;
  created_at: string;
  members: { user_id: string; email: string | null; display_name: string | null }[];
};

type DrawWithUnit = {
  id: string;
  team_id: string;
  unit_id: string;
  period: "mid" | "final";
  drawn_at: string;
  unit: { grade: number; unit_number: number; title: string } | null;
};

type Props = {
  useSameTeamsForFinal: boolean;
  midTeams: TeamWithMembers[];
  finalTeams: TeamWithMembers[];
  midDraws: DrawWithUnit[];
  finalDraws: DrawWithUnit[];
};

export function PresentationsInstructorView({
  useSameTeamsForFinal,
  midTeams,
  finalTeams,
  midDraws,
  finalDraws,
}: Props) {
  const [sameTeams, setSameTeams] = useState(useSameTeamsForFinal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMidForm, setShowMidForm] = useState(false);
  const [showFinalForm, setShowFinalForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamWithMembers | null>(null);
  const [students, setStudents] = useState<{ id: string; email: string | null; display_name: string | null }[]>([]);

  async function handleToggleSameTeams(checked: boolean) {
    setLoading(true);
    setError(null);
    try {
      await setUseSameTeamsForFinal(checked);
      setSameTeams(checked);
    } catch (e) {
      setError(e instanceof Error ? e.message : "설정 저장 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleRunMid() {
    setLoading(true);
    setError(null);
    try {
      await runMidLottery();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "중간 추첨 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleRunFinal() {
    setLoading(true);
    setError(null);
    try {
      await runFinalLottery();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "기말 추첨 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMidDraws() {
    if (!confirm("중간 추첨 결과를 모두 삭제하고 다시 추첨할 수 있습니다. 삭제할까요?")) return;
    setLoading(true);
    setError(null);
    try {
      await deleteDrawsForPeriod("mid");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "삭제 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteFinalDraws() {
    if (!confirm("기말 추첨 결과를 모두 삭제하고 다시 추첨할 수 있습니다. 삭제할까요?")) return;
    setLoading(true);
    setError(null);
    try {
      await deleteDrawsForPeriod("final");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "삭제 실패");
    } finally {
      setLoading(false);
    }
  }

  async function openTeamForm(period: "mid" | "final", team?: TeamWithMembers) {
    setEditingTeam(team ?? null);
    if (period === "mid") setShowMidForm(true);
    else setShowFinalForm(true);
    const list = await getStudentsForPicker();
    setStudents(list);
  }

  function closeTeamForm() {
    setShowMidForm(false);
    setShowFinalForm(false);
    setEditingTeam(null);
  }

  async function handleSaveTeam(
    period: "mid" | "final",
    name: string | null,
    memberIds: string[]
  ) {
    setLoading(true);
    setError(null);
    try {
      if (editingTeam) {
        await updateTeam(editingTeam.id, name, memberIds);
      } else {
        await createTeam(period, name, memberIds);
      }
      closeTeamForm();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteTeam(teamId: string) {
    if (!confirm("이 팀을 삭제할까요?")) return;
    setLoading(true);
    setError(null);
    try {
      await deleteTeam(teamId);
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "삭제 실패");
    } finally {
      setLoading(false);
    }
  }

  const drawByTeam = (draws: DrawWithUnit[]) => {
    const map = new Map<string, DrawWithUnit>();
    draws.forEach((d) => map.set(d.team_id, d));
    return map;
  };
  const midByTeam = drawByTeam(midDraws);
  const finalByTeam = drawByTeam(finalDraws);

  return (
    <main>
      <h1 className="text-2xl font-bold text-gray-900">발표 팀·단원</h1>
      <p className="mt-2 text-gray-600">
        중간/기말 발표 팀을 구성하고, 팀별로 단원 추첨을 진행합니다.
      </p>

      {error && (
        <div className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">설정</h2>
        <label className="mt-2 flex items-center gap-2">
          <input
            type="checkbox"
            checked={sameTeams}
            onChange={(e) => handleToggleSameTeams(e.target.checked)}
            disabled={loading}
            className="rounded"
          />
          <span>기말 발표에 중간과 동일한 팀 사용</span>
        </label>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">중간 발표 팀 (3·5학년 단원)</h2>
        <button
          type="button"
          onClick={() => openTeamForm("mid")}
          disabled={loading}
          className="mt-2 rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          팀 추가
        </button>
        <ul className="mt-4 space-y-2">
          {midTeams.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded border border-gray-200 bg-gray-50 p-3">
              <div>
                <span className="font-medium">{t.name || `팀 ${t.id.slice(0, 8)}`}</span>
                <span className="ml-2 text-gray-600">
                  {t.members.map((m) => m.display_name || m.email || m.user_id.slice(0, 8)).join(", ")}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openTeamForm("mid", t)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  수정
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTeam(t.id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleRunMid}
            disabled={loading || midTeams.length === 0 || midDraws.length > 0}
            className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            중간 추첨 실행
          </button>
          {midDraws.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteMidDraws}
              disabled={loading}
              className="rounded border border-red-300 bg-white px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              중간 추첨 결과 삭제
            </button>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">기말 발표 팀 (4·6학년 단원)</h2>
        {!sameTeams && (
          <>
            <button
              type="button"
              onClick={() => openTeamForm("final")}
              disabled={loading}
              className="mt-2 rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              팀 추가
            </button>
            <ul className="mt-4 space-y-2">
              {finalTeams.map((t) => (
                <li key={t.id} className="flex items-center justify-between rounded border border-gray-200 bg-gray-50 p-3">
                  <div>
                    <span className="font-medium">{t.name || `팀 ${t.id.slice(0, 8)}`}</span>
                    <span className="ml-2 text-gray-600">
                      {t.members.map((m) => m.display_name || m.email || m.user_id.slice(0, 8)).join(", ")}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openTeamForm("final", t)}
                      className="text-sm text-indigo-600 hover:underline"
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTeam(t.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        {sameTeams && (
          <p className="mt-2 text-gray-600">중간 발표와 동일한 팀을 사용합니다.</p>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleRunFinal}
            disabled={
              loading ||
              (sameTeams ? midTeams.length === 0 : finalTeams.length === 0) ||
              midDraws.length === 0 ||
              finalDraws.length > 0
            }
            className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            기말 추첨 실행
          </button>
          {finalDraws.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteFinalDraws}
              disabled={loading}
              className="rounded border border-red-300 bg-white px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              기말 추첨 결과 삭제
            </button>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">추첨 결과</h2>
        <h3 className="mt-4 font-medium text-gray-800">중간 발표 (3·5학년)</h3>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full border border-gray-200">
            <thead>
              <tr className="bg-gray-100">
                <th className="border-b border-gray-200 px-4 py-2 text-left">팀</th>
                <th className="border-b border-gray-200 px-4 py-2 text-left">추첨 단원</th>
              </tr>
            </thead>
            <tbody>
              {midTeams.map((t) => (
                <tr key={t.id}>
                  <td className="border-b border-gray-200 px-4 py-2">
                    {t.name || t.id.slice(0, 8)}
                    <span className="ml-2 text-gray-500 text-sm">
                      {t.members.map((m) => m.display_name || m.email).join(", ")}
                    </span>
                  </td>
                  <td className="border-b border-gray-200 px-4 py-2">
                    {midByTeam.get(t.id)?.unit
                      ? `${midByTeam.get(t.id)!.unit!.grade}학년 ${midByTeam.get(t.id)!.unit!.unit_number}단원: ${midByTeam.get(t.id)!.unit!.title}`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-6 font-medium text-gray-800">기말 발표 (4·6학년)</h3>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full border border-gray-200">
            <thead>
              <tr className="bg-gray-100">
                <th className="border-b border-gray-200 px-4 py-2 text-left">팀</th>
                <th className="border-b border-gray-200 px-4 py-2 text-left">추첨 단원</th>
              </tr>
            </thead>
            <tbody>
              {(sameTeams ? midTeams : finalTeams).map((t) => (
                <tr key={t.id}>
                  <td className="border-b border-gray-200 px-4 py-2">
                    {t.name || t.id.slice(0, 8)}
                    <span className="ml-2 text-gray-500 text-sm">
                      {t.members.map((m) => m.display_name || m.email).join(", ")}
                    </span>
                  </td>
                  <td className="border-b border-gray-200 px-4 py-2">
                    {finalByTeam.get(t.id)?.unit
                      ? `${finalByTeam.get(t.id)!.unit!.grade}학년 ${finalByTeam.get(t.id)!.unit!.unit_number}단원: ${finalByTeam.get(t.id)!.unit!.title}`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {midTeams.length === 0 && (
          <p className="mt-2 text-gray-500">팀을 구성한 뒤 추첨을 실행하면 결과가 표시됩니다.</p>
        )}
      </section>

      {(showMidForm || showFinalForm) && (
        <TeamForm
          period={showMidForm ? "mid" : "final"}
          initialTeam={editingTeam}
          students={students}
          onSave={handleSaveTeam}
          onCancel={closeTeamForm}
          loading={loading}
        />
      )}
    </main>
  );
}
