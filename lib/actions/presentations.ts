"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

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

async function requireInstructor() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "instructor") throw new Error("교수자만 실행할 수 있습니다.");
  return { supabase, userId: user.id };
}

export async function getPresentationSettings() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("presentation_settings")
    .select("*")
    .limit(1)
    .single();
  return data as { id: string; use_same_teams_for_final: boolean; updated_at: string } | null;
}

export async function setUseSameTeamsForFinal(value: boolean) {
  await requireInstructor();
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("presentation_settings")
    .select("id")
    .limit(1)
    .single();
  if (existing) {
    await supabase
      .from("presentation_settings")
      .update({ use_same_teams_for_final: value, updated_at: new Date().toISOString() })
      .eq("id", existing.id);
  } else {
    await supabase.from("presentation_settings").insert({ use_same_teams_for_final: value });
  }
  revalidatePath("/dashboard/presentations");
}

export async function getTeams(period: "mid" | "final") {
  const supabase = await createClient();
  const { data: teams } = await supabase
    .from("teams")
    .select("id, period, name, created_at")
    .eq("period", period)
    .order("created_at");
  if (!teams?.length) return [] as TeamWithMembers[];
  const { data: members } = await supabase
    .from("team_members")
    .select("team_id, user_id")
    .in("team_id", teams.map((t) => t.id));
  const userIds = [...new Set((members ?? []).map((m) => m.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, email, display_name")
    .in("id", userIds);
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  return teams.map((t) => ({
    ...t,
    name: t.name ?? null,
    members: (members ?? [])
      .filter((m) => m.team_id === t.id)
      .map((m) => {
        const p = profileMap.get(m.user_id);
        return { user_id: m.user_id, email: p?.email ?? null, display_name: p?.display_name ?? null };
      }),
  })) as TeamWithMembers[];
}

export async function getTeamDraws(period: "mid" | "final") {
  const supabase = await createClient();
  const { data: draws } = await supabase
    .from("team_draws")
    .select("id, team_id, unit_id, period, drawn_at")
    .eq("period", period);
  if (!draws?.length) return [] as DrawWithUnit[];
  const unitIds = [...new Set(draws.map((d) => d.unit_id))];
  const { data: units } = await supabase
    .from("textbook_units")
    .select("id, grade, unit_number, title")
    .in("id", unitIds);
  const unitMap = new Map((units ?? []).map((u) => [u.id, u]));
  return draws.map((d) => ({
    ...d,
    unit: unitMap.get(d.unit_id) ?? null,
  })) as DrawWithUnit[];
}

export async function getCurrentUserRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  return profile?.role ?? "student";
}

export async function getStudentsForPicker() {
  await requireInstructor();
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, email, display_name")
    .eq("role", "student")
    .order("email");
  return (data ?? []) as { id: string; email: string | null; display_name: string | null }[];
}

export async function createTeam(period: "mid" | "final", name: string | null, memberIds: string[]) {
  const { supabase } = await requireInstructor();
  if (memberIds.length === 0 || memberIds.length > 2)
    throw new Error("팀당 1명 또는 2명만 선택할 수 있습니다.");
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .insert({ period, name: name || null })
    .select("id")
    .single();
  if (teamError || !team) throw new Error(teamError?.message ?? "팀 생성 실패");
  for (const uid of memberIds) {
    await supabase.from("team_members").insert({ team_id: team.id, user_id: uid });
  }
  revalidatePath("/dashboard/presentations");
  return team.id;
}

export async function updateTeam(
  teamId: string,
  name: string | null,
  memberIds: string[]
) {
  await requireInstructor();
  if (memberIds.length === 0 || memberIds.length > 2)
    throw new Error("팀당 1명 또는 2명만 선택할 수 있습니다.");
  const supabase = await createClient();
  await supabase.from("team_members").delete().eq("team_id", teamId);
  for (const uid of memberIds) {
    await supabase.from("team_members").insert({ team_id: teamId, user_id: uid });
  }
  await supabase.from("teams").update({ name: name || null }).eq("id", teamId);
  revalidatePath("/dashboard/presentations");
}

export async function deleteTeam(teamId: string) {
  await requireInstructor();
  const supabase = await createClient();
  await supabase.from("teams").delete().eq("id", teamId);
  revalidatePath("/dashboard/presentations");
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export async function runMidLottery() {
  const { supabase } = await requireInstructor();
  const { data: teams } = await supabase
    .from("teams")
    .select("id")
    .eq("period", "mid");
  if (!teams?.length) throw new Error("중간 발표 팀을 먼저 구성해 주세요.");
  const { data: existing } = await supabase
    .from("team_draws")
    .select("id")
    .eq("period", "mid")
    .limit(1);
  if (existing?.length) throw new Error("이미 중간 추첨이 완료되었습니다. 다시 추첨하려면 기존 결과를 삭제해 주세요.");
  const { data: units } = await supabase
    .from("textbook_units")
    .select("id")
    .in("grade", [3, 5]);
  if (!units || units.length < teams.length)
    throw new Error("단원 수가 팀 수보다 적습니다.");
  const shuffled = shuffle(units);
  const toInsert = teams.map((t, i) => ({
    team_id: t.id,
    unit_id: shuffled[i].id,
    period: "mid" as const,
  }));
  await supabase.from("team_draws").insert(toInsert);
  revalidatePath("/dashboard/presentations");
}

export async function runFinalLottery() {
  const { supabase } = await requireInstructor();
  const { data: settings } = await supabase
    .from("presentation_settings")
    .select("use_same_teams_for_final")
    .limit(1)
    .single();
  const useSame = settings?.use_same_teams_for_final ?? false;
  const period: "mid" | "final" = useSame ? "mid" : "final";
  const { data: teams } = await supabase
    .from("teams")
    .select("id")
    .eq("period", period);
  if (!teams?.length) throw new Error("기말 발표 팀을 먼저 구성해 주세요.");
  const { data: existing } = await supabase
    .from("team_draws")
    .select("id")
    .eq("period", "final")
    .limit(1);
  if (existing?.length) throw new Error("이미 기말 추첨이 완료되었습니다.");
  const { data: midDraws } = await supabase
    .from("team_draws")
    .select("team_id, unit_id")
    .eq("period", "mid");
  const { data: allUnits } = await supabase
    .from("textbook_units")
    .select("id, grade");
  const unitGrade = new Map((allUnits ?? []).map((u) => [u.id, u.grade]));
  const usedGrade4: string[] = [];
  const usedGrade6: string[] = [];
  const toInsert: { team_id: string; unit_id: string; period: "final" }[] = [];
  for (const t of teams) {
    const midRow = (midDraws ?? []).find((d) => d.team_id === t.id);
    if (!midRow) throw new Error(`팀 ${t.id}의 중간 추첨 결과가 없습니다.`);
    const grade = unitGrade.get(midRow.unit_id);
    const poolGrade = grade === 3 ? 6 : 4;
    const { data: pool } = await supabase
      .from("textbook_units")
      .select("id")
      .eq("grade", poolGrade);
    const available = (pool ?? []).filter(
      (u) =>
        (poolGrade === 4 && !usedGrade4.includes(u.id)) ||
        (poolGrade === 6 && !usedGrade6.includes(u.id))
    );
    if (available.length === 0) throw new Error(`${poolGrade}학년 단원 풀이 부족합니다.`);
    const chosen = available[Math.floor(Math.random() * available.length)];
    if (poolGrade === 4) usedGrade4.push(chosen.id);
    else usedGrade6.push(chosen.id);
    toInsert.push({ team_id: t.id, unit_id: chosen.id, period: "final" });
  }
  await supabase.from("team_draws").insert(toInsert);
  revalidatePath("/dashboard/presentations");
}

export async function deleteDrawsForPeriod(period: "mid" | "final") {
  await requireInstructor();
  const supabase = await createClient();
  await supabase.from("team_draws").delete().eq("period", period);
  revalidatePath("/dashboard/presentations");
}

export async function getMyTeamAndDraws(userId: string) {
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("team_members")
    .select("team_id")
    .eq("user_id", userId);
  if (!members?.length) return { team: null, draws: [] };
  const teamIds = members.map((m) => m.team_id);
  const { data: teams } = await supabase
    .from("teams")
    .select("id, period, name")
    .in("id", teamIds);
  const { data: teamMembers } = await supabase
    .from("team_members")
    .select("team_id, user_id")
    .in("team_id", teamIds);
  const userIds = [...new Set((teamMembers ?? []).map((m) => m.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, email, display_name")
    .in("id", userIds);
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const myTeamId = members[0].team_id;
  const myTeam = teams?.find((t) => t.id === myTeamId);
  if (!myTeam) return { team: null, draws: [] };
  const teammates = (teamMembers ?? [])
    .filter((m) => m.team_id === myTeamId)
    .map((m) => profileMap.get(m.user_id))
    .filter(Boolean) as { id: string; email: string | null; display_name: string | null }[];
  const { data: draws } = await supabase
    .from("team_draws")
    .select("id, period, unit_id, drawn_at")
    .eq("team_id", myTeamId);
  const unitIds = [...new Set((draws ?? []).map((d) => d.unit_id))];
  const { data: units } = await supabase
    .from("textbook_units")
    .select("id, grade, unit_number, title")
    .in("id", unitIds);
  const unitMap = new Map((units ?? []).map((u) => [u.id, u]));
  const drawsWithUnit = (draws ?? []).map((d) => ({
    period: d.period,
    drawn_at: d.drawn_at,
    unit: unitMap.get(d.unit_id) ?? null,
  }));
  return {
    team: { id: myTeam.id, period: myTeam.period, name: myTeam.name, members: teammates },
    draws: drawsWithUnit,
  };
}
