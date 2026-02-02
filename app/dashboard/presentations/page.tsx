import { createClient } from "@/lib/supabase/server";
import { getPresentationSettings, getTeams, getTeamDraws, getCurrentUserRole, getMyTeamAndDraws } from "@/lib/actions/presentations";
import { PresentationsInstructorView } from "./PresentationsInstructorView";
import { PresentationsStudentView } from "./PresentationsStudentView";

export default async function PresentationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = await getCurrentUserRole();

  if (role === "instructor") {
    const [settings, midTeams, finalTeams, midDraws, finalDraws] = await Promise.all([
      getPresentationSettings(),
      getTeams("mid"),
      getTeams("final"),
      getTeamDraws("mid"),
      getTeamDraws("final"),
    ]);
    return (
      <PresentationsInstructorView
        useSameTeamsForFinal={settings?.use_same_teams_for_final ?? false}
        midTeams={midTeams}
        finalTeams={finalTeams}
        midDraws={midDraws}
        finalDraws={finalDraws}
      />
    );
  }

  if (!user) return null;
  const { team, draws } = await getMyTeamAndDraws(user.id);
  return <PresentationsStudentView team={team} draws={draws} />;
}
