-- Run on an empty, migrated test database only. All changes roll back.
begin;
do $$
begin
  if exists (select from greetkit_private.events)
    or exists (select from greetkit_private.daily_counts)
  then raise exception 'Use an empty test database';
  end if;
  if has_function_privilege('anon', 'public.gk_count(text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.gk_count(text,text)', 'execute')
    or has_function_privilege('anon', 'public.gk_totals(int)', 'execute')
    or has_function_privilege('authenticated', 'public.gk_totals(int)', 'execute')
  then raise exception 'Unexpected API access';
  end if;
end $$;

insert into greetkit_private.events(visit,kind,device,source,country)
values (gen_random_uuid(),'home','Phone','Direct','ZZ');
set local role service_role;
select public.gk_record(gen_random_uuid(),'home',null,'Phone','Direct','ZZ');
select public.gk_count('home',null);
select public.gk_count('editor','emerald-christmas');
select public.gk_count('png','emerald-christmas');
select public.gk_count('png','emerald-christmas');
select public.gk_count('retry','emerald-christmas');
do $$
declare r jsonb := public.gk_totals(7);
begin
  if r->>'views' is distinct from '4'
    or jsonb_array_length(r->'trend') is distinct from 7
    or r#>>'{trend,6,downloads}' is distinct from '2'
    or r#>>'{designs,0,retries}' is distinct from '1'
    or r ?| array['visits','dimensions','converted']
  then raise exception 'Incorrect totals';
  end if;
end $$;
reset role;
do $$
begin
  if (select count(*) from greetkit_private.events) <> 1
    or (select count(*) from greetkit_private.daily_counts) <> 4
  then raise exception 'Expected daily counters only';
  end if;
end $$;
rollback;
