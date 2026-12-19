-- MaxAlign visitor journeys: raw events from public/assets/track.js, written only by the `collect` edge function.
create table if not exists public.visit_sessions (
  sid text primary key,
  vid text not null,
  started_at timestamptz not null default now(),
  landing_path text,
  referrer text,
  device text,
  country text,
  city text,
  gclid text, gbraid text, wbraid text,
  utm_source text, utm_medium text, utm_campaign text, utm_term text, utm_content text
);
create table if not exists public.visit_events (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  sid text not null,
  vid text not null,
  pid text not null,
  path text not null,
  type text not null,
  client_ts timestamptz,
  ms integer,
  data jsonb not null default '{}'
);
create index if not exists visit_events_sid_idx on public.visit_events (sid, client_ts);
create index if not exists visit_events_received_idx on public.visit_events (received_at);
create index if not exists visit_sessions_started_idx on public.visit_sessions (started_at);

alter table public.visit_sessions enable row level security;
alter table public.visit_events enable row level security;
-- No policies: the public anon key can neither read nor write. The edge function uses the service role.

-- One row per visit, with where it came from, what was seen and how it ended.
create or replace view public.visit_journeys with (security_invoker = on) as
with ev as (
  select e.*, row_number() over (partition by sid order by client_ts, id) rn
  from public.visit_events e
),
pages as (
  select sid, pid, min(path) path, min(client_ts) at,
         max(coalesce((data->>'visible_s')::int,0)) visible_s,
         max(coalesce((data->>'max_scroll')::int,(data->>'pct')::int,0)) max_scroll,
         (array_agg(data->>'last_section' order by client_ts desc) filter (where data ? 'last_section'))[1] last_section,
         count(*) filter (where type='section_view') sections_seen
  from ev group by sid, pid
),
agg as (
  select sid,
    count(distinct pid) pages,
    sum(visible_s) visible_s,
    string_agg(path, ' → ' order by at) path_list,
    (array_agg(path order by at desc))[1] exit_path,
    (array_agg(last_section order by at desc))[1] exit_section,
    (array_agg(max_scroll order by at))[1] landing_scroll,
    (array_agg(sections_seen order by at))[1] landing_sections
  from pages group by sid
),
outc as (
  select sid,
    bool_or(type='click' and data->>'kind'='call') called,
    bool_or(type='click' and data->>'kind'='whatsapp') whatsapped,
    bool_or(type='booking_start') booking_started,
    bool_or(type='booking_request') booking_sent,
    bool_or(type='click' and data->>'kind'='directions') directions,
    max(client_ts) last_ts
  from ev group by sid
)
select s.sid, s.vid, s.started_at, s.landing_path, s.device, s.city,
  case when s.gclid is not null or s.gbraid is not null or s.wbraid is not null or s.utm_medium in ('cpc','ppc','paid') then 'Google Ads'
       when s.referrer ~* 'google\.' then 'Google search / Maps'
       when s.referrer ~* 'facebook|instagram|fb\.' then 'Facebook / Instagram'
       when coalesce(s.referrer,'')='' then 'Direct'
       else 'Other: ' || substring(s.referrer from '://([^/]+)') end as source,
  s.utm_campaign, s.utm_term, s.gclid is not null as has_gclid,
  a.pages, a.visible_s, a.path_list, a.exit_path, a.exit_section, a.landing_scroll, a.landing_sections,
  o.called, o.whatsapped, o.booking_started, o.booking_sent, o.directions, o.last_ts,
  case when o.booking_sent then 'Sent booking on WhatsApp'
       when o.called then 'Tapped Call'
       when o.whatsapped then 'Tapped WhatsApp'
       when o.directions then 'Opened directions'
       when o.booking_started then 'Started booking, gave up'
       when coalesce(a.visible_s,0) < 10 and a.pages = 1 then 'Bounced (<10 s)'
       else 'Left without contacting' end as outcome
from public.visit_sessions s
left join agg a using (sid)
left join outc o using (sid);

-- Retention: keep 13 months of raw events.
create or replace function public.prune_visit_events() returns void language sql security definer set search_path = public as $$
  delete from public.visit_events where received_at < now() - interval '13 months';
  delete from public.visit_sessions where started_at < now() - interval '13 months';
$$;
revoke all on function public.prune_visit_events() from public, anon, authenticated;
