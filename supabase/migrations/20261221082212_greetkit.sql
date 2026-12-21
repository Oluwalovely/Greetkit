-- Apply once in the Supabase SQL editor. Only server-side RPCs can access events.
begin;
create schema if not exists greetkit_private;
revoke all on schema greetkit_private from public, anon, authenticated;
create table greetkit_private.events (
  happened timestamptz not null default now(),
  visit uuid not null,
  kind text not null check (kind in ('home','gallery','editor','edit','png','jpeg','retry','render_error','export_error','preview_error')),
  design text check (design ~ '^[a-z0-9-]{1,60}$'),
  device text not null check (device in ('Phone','Tablet','Desktop')),
  source text not null check (source in ('Direct','Google','Instagram','WhatsApp','Facebook','LinkedIn','Other')),
  country text not null check (country ~ '^[A-Z]{2}$')
);
alter table greetkit_private.events enable row level security;
create index on greetkit_private.events (happened);
create index on greetkit_private.events (visit, happened);

create function public.gk_record(p_visit uuid,p_kind text,p_design text,p_device text,p_source text,p_country text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from greetkit_private.events where visit=p_visit and happened>now()-interval '1 minute') >= 60 then return; end if;
  insert into greetkit_private.events(visit,kind,design,device,source,country)
  values(p_visit,p_kind,p_design,p_device,p_source,p_country);
end $$;

create function public.gk_report(p_days int)
returns jsonb language sql stable security definer set search_path = '' as $$
with dates as (
  select (now() at time zone 'UTC')::date as today, least(90,greatest(1,p_days)) as days
), e as materialized (
  select *, (happened at time zone 'UTC')::date as day, kind in ('png','jpeg') as downloaded
  from greetkit_private.events, dates where happened >= ((today-days+1)::timestamp at time zone 'UTC')
), visits as (
  select distinct on (visit) visit,device,source,country from e order by visit,happened
), dims as (
  select d.category,d.label,count(*) as value from visits v cross join lateral
    (values ('Devices',v.device),('Sources',v.source),('Countries',v.country)) d(category,label)
    group by 1,2
), daily as (
  select day,count(distinct visit) as visits,count(*) filter(where downloaded) as downloads
  from e group by day
), trend as (
  select (today-i) as day, coalesce(d.visits,0) as visits,coalesce(d.downloads,0) as downloads
  from dates cross join lateral generate_series(0,days-1) i left join daily d on d.day=today-i
), designs as (
  select design, count(*) filter(where kind='editor') as opens,
    count(distinct visit) filter(where kind='edit') as edits,
    count(*) filter(where kind='png') as png, count(*) filter(where kind='jpeg') as jpeg,
    count(*) filter(where kind='retry') as retries,
    count(*) filter(where kind='export_error') as exports_failed,
    count(*) filter(where kind='render_error') as renders_failed,
    count(*) filter(where kind='preview_error') as previews_failed
  from e where design is not null group by design
), stages as (
  select kind as label,count(distinct visit) as value from e where kind in ('home','gallery','editor','edit') group by kind
)
select jsonb_build_object(
  'visits',(select count(*) from visits),
  'converted',(select count(distinct visit) from e where downloaded),
  'views',(select count(*) from e where kind in ('home','gallery','editor')),
  'trend',(select jsonb_agg(t order by t.day) from trend t),
  'dimensions',coalesce((select jsonb_agg(d order by d.value desc,d.label) from dims d),'[]'),
  'designs',coalesce((select jsonb_agg(d order by d.design) from designs d),'[]'),
  'stages',coalesce((select jsonb_agg(s) from stages s),'[]')
)
$$;
revoke execute on function public.gk_record(uuid,text,text,text,text,text), public.gk_report(int) from public,anon,authenticated;
grant execute on function public.gk_record(uuid,text,text,text,text,text), public.gk_report(int) to service_role;
create extension if not exists pg_cron;
select cron.schedule('greetkit-retention','17 2 * * *',
  $$delete from greetkit_private.events where happened < now()-interval '90 days'$$);
commit;
