"use client";

import { useState, useEffect } from "react";

type TeamWithMembers = {
  id: string;
  period: "mid" | "final";
  name: string | null;
  created_at: string;
  members: { user_id: string; email: string | null; display_name: string | null }[];
};

type Student = { id: string; email: string | null; display_name: string | null };

type Props = {
  period: "mid" | "final";
  initialTeam: TeamWithMembers | null;
  students: Student[];
  onSave: (period: "mid" | "final", name: string | null, memberIds: string[]) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
};

export function TeamForm({
  period,
  initialTeam,
  students,
  onSave,
  onCancel,
  loading,
}: Props) {
  const [name, setName] = useState(initialTeam?.name ?? "");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(initialTeam?.members.map((m) => m.user_id) ?? [])
  );

  useEffect(() => {
    if (initialTeam) {
      setName(initialTeam.name ?? "");
      setSelectedIds(new Set(initialTeam.members.map((m) => m.user_id)));
    }
  }, [initialTeam]);

  function toggleMember(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 2) next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedIds.size === 0 || selectedIds.size > 2) return;
    await onSave(period, name.trim() || null, [...selectedIds]);
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900">
          {period === "mid" ? "중간" : "기말"} 발표 팀 {initialTeam ? "수정" : "추가"}
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="team-name" className="block text-sm font-medium text-gray-700">
              팀 이름 (선택)
            </label>
            <input
              id="team-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 1팀"
              className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              구성원 (1~2명)
            </label>
            <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto border border-gray-200 rounded p-2">
              {students.map((s) => (
                <li key={s.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`member-${s.id}`}
                    checked={selectedIds.has(s.id)}
                    onChange={() => toggleMember(s.id)}
                    disabled={!selectedIds.has(s.id) && selectedIds.size >= 2}
                    className="rounded"
                  />
                  <label htmlFor={`member-${s.id}`} className="text-sm text-gray-700">
                    {s.display_name || s.email || s.id.slice(0, 8)}
                  </label>
                </li>
              ))}
            </ul>
            {selectedIds.size > 2 && (
              <p className="mt-1 text-sm text-amber-600">팀당 2명까지 선택 가능합니다.</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="rounded border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading || selectedIds.size === 0}
              className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "저장 중…" : "저장"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
