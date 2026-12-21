begin;
create table greetkit_private.daily_counts (
  day date not null,
  kind text not null check (kind in ('home','gallery','editor','edit','png','jpeg','retry','render_error','export_error','preview_error')),
  design text not null,
  total bigint not null check (total > 0),
  primary key (day, kind, design),
  check (case when kind in ('home','gallery') then design = ''
              else design ~ '^[a-z0-9-]{1,60}$' end)
);
alter table greetkit_private.daily_counts enable row level security;
revoke all on greetkit_private.daily_counts from public, anon, authenticated;

create function public.gk_count(p_kind text, p_design text)
returns void language sql security definer set search_path = '' as $$
  insert into greetkit_private.daily_counts as c (day, kind, design, total)
  values ((now() at time zone 'UTC')::date, p_kind, coalesce(p_design,''), 1)
  on conflict (day, kind, design) do update set total = c.total + 1;
$$;

-- During rollout older servers may still call the original RPC. Ignore identifiers.
create or replace function public.gk_record(p_visit uuid,p_kind text,p_design text,p_device text,p_source text,p_country text)
returns void language sql security definer set search_path = '' as $$
  select public.gk_count(p_kind, p_design);
$$;

create function public.gk_totals(p_days int)
returns jsonb language sql stable security definer set search_path = '' as $$
with dates as (
  select (now() at time zone 'UTC')::date as today, least(90,greatest(1,p_days)) as days
), e as materialized (
  select day, kind, design, total from greetkit_private.daily_counts, dates
  where day between today-days+1 and today
  union all
  -- Legacy rows age out under the original retention job. Never copy identifiers.
  select (happened at time zone 'UTC')::date, kind, coalesce(design,''), count(*)
  from greetkit_private.events, dates
  where happened >= ((today-days+1)::timestamp at time zone 'UTC')
  group by 1,2,3
), daily as (
  select day, sum(total) filter(where kind in ('home','gallery','editor')) as views,
    sum(total) filter(where kind in ('png','jpeg')) as downloads
  from e group by day
), trend as (
  select today-i as day, coalesce(d.views,0) as views, coalesce(d.downloads,0) as downloads
  from dates cross join lateral generate_series(0,days-1) as i
  left join daily d on d.day=today-i
), designs as (
  select design,
    coalesce(sum(total) filter(where kind='editor'),0) as opens,
    coalesce(sum(total) filter(where kind='edit'),0) as edits,
    coalesce(sum(total) filter(where kind='png'),0) as png,
    coalesce(sum(total) filter(where kind='jpeg'),0) as jpeg,
    coalesce(sum(total) filter(where kind='retry'),0) as retries,
    coalesce(sum(total) filter(where kind='export_error'),0) as exports_failed,
    coalesce(sum(total) filter(where kind='render_error'),0) as renders_failed,
    coalesce(sum(total) filter(where kind='preview_error'),0) as previews_failed
  from e where design <> '' group by design
), stages as (
  select kind as label,sum(total) as value from e where kind in ('home','gallery','editor','edit') group by kind
)
select jsonb_build_object(
  'views',(select sum(views) from trend),
  'trend',(select jsonb_agg(t order by t.day) from trend t),
  'designs',coalesce((select jsonb_agg(d order by d.design) from designs d),'[]'),
  'stages',coalesce((select jsonb_agg(s order by s.label) from stages s),'[]')
)
$$;
revoke execute on function public.gk_count(text,text), public.gk_totals(int) from public,anon,authenticated;
grant execute on function public.gk_count(text,text), public.gk_totals(int) to service_role;

select cron.schedule('greetkit-daily-retention','22 2 * * *',
  $$delete from greetkit_private.daily_counts where day < (now() at time zone 'UTC')::date - 89$$);
commit;
