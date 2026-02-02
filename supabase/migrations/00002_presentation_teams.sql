-- profiles: role 추가 (instructor | student)
alter table public.profiles
  add column if not exists role text not null default 'student';

-- presentation_settings: 과목당 1행, 기말에 중간과 동일한 팀 사용 여부
create table if not exists public.presentation_settings (
  id uuid primary key default gen_random_uuid(),
  use_same_teams_for_final boolean not null default false,
  updated_at timestamptz default now()
);

-- 팀 (중간/기말)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  period text not null check (period in ('mid', 'final')),
  name text,
  created_at timestamptz default now()
);

-- 팀 구성원 (1팀당 1~2명)
create table if not exists public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (team_id, user_id)
);

-- 교과서 단원 (시드로 채움)
create table if not exists public.textbook_units (
  id uuid primary key default gen_random_uuid(),
  grade smallint not null check (grade in (3, 4, 5, 6)),
  unit_number smallint not null check (unit_number >= 1 and unit_number <= 12),
  title text not null,
  unique (grade, unit_number)
);

-- 추첨 결과
create table if not exists public.team_draws (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  unit_id uuid not null references public.textbook_units (id) on delete restrict,
  period text not null check (period in ('mid', 'final')),
  drawn_at timestamptz default now(),
  unique (team_id, period)
);

-- 인덱스
create index if not exists idx_team_members_user_id on public.team_members (user_id);
create index if not exists idx_team_draws_team_id on public.team_draws (team_id);
create index if not exists idx_textbook_units_grade on public.textbook_units (grade);

-- RLS: 교수자 여부 헬퍼 (프로필에서 role 조회)
create or replace function public.is_instructor()
returns boolean as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'instructor'
  );
$$ language sql security definer stable;

-- 교수자는 팀 구성원 선택을 위해 전체 프로필 조회 가능
create policy "Instructors can read all profiles"
  on public.profiles for select
  using (public.is_instructor());

-- presentation_settings
alter table public.presentation_settings enable row level security;
create policy "Instructor can manage presentation_settings"
  on public.presentation_settings for all
  using (public.is_instructor());
create policy "Students can read presentation_settings"
  on public.presentation_settings for select
  using (true);

-- teams
alter table public.teams enable row level security;
create policy "Instructor can manage teams"
  on public.teams for all
  using (public.is_instructor());
create policy "Students can read own teams"
  on public.teams for select
  using (
    exists (
      select 1 from public.team_members tm
      where tm.team_id = teams.id and tm.user_id = auth.uid()
    )
  );

-- team_members
alter table public.team_members enable row level security;
create policy "Instructor can manage team_members"
  on public.team_members for all
  using (public.is_instructor());
create policy "Students can read own membership"
  on public.team_members for select
  using (user_id = auth.uid());

-- textbook_units (모두 읽기만)
alter table public.textbook_units enable row level security;
create policy "Authenticated can read textbook_units"
  on public.textbook_units for select
  to authenticated
  using (true);
create policy "Instructor can manage textbook_units"
  on public.textbook_units for all
  using (public.is_instructor());

-- team_draws
alter table public.team_draws enable row level security;
create policy "Instructor can manage team_draws"
  on public.team_draws for all
  using (public.is_instructor());
create policy "Students can read draws of own team"
  on public.team_draws for select
  using (
    exists (
      select 1 from public.team_members tm
      where tm.team_id = team_draws.team_id and tm.user_id = auth.uid()
    )
  );

-- presentation_settings 초기 행 (1개만 유지)
insert into public.presentation_settings (use_same_teams_for_final)
select false
where not exists (select 1 from public.presentation_settings);
