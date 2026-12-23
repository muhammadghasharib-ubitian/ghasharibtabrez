create table public.rate_limits (
  ip_address text not null,
  endpoint_name text not null,
  request_count integer not null default 1 check (request_count > 0),
  window_start timestamptz not null default now(),
  primary key (ip_address, endpoint_name)
);

grant all on public.rate_limits to service_role;

alter table public.rate_limits enable row level security;

create or replace function public.record_rate_limited_link_click(
  _ip_address text,
  _endpoint_name text,
  _link_id uuid,
  _referrer text,
  _user_agent text,
  _device text,
  _os text,
  _browser text,
  _country text,
  _country_code text,
  _city text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
  current_window timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended(_ip_address || ':' || _endpoint_name, 0));

  delete from public.rate_limits
  where window_start < now() - interval '5 minutes';

  select request_count, window_start
    into current_count, current_window
  from public.rate_limits
  where ip_address = _ip_address
    and endpoint_name = _endpoint_name
  for update;

  if not found or current_window <= now() - interval '60 seconds' then
    insert into public.rate_limits (ip_address, endpoint_name, request_count, window_start)
    values (_ip_address, _endpoint_name, 1, now())
    on conflict (ip_address, endpoint_name)
    do update set request_count = 1, window_start = excluded.window_start;
  elsif current_count >= 5 then
    return false;
  else
    update public.rate_limits
    set request_count = request_count + 1
    where ip_address = _ip_address
      and endpoint_name = _endpoint_name;
  end if;

  insert into public.link_clicks (
    link_id, referrer, user_agent, device, os, browser, country, country_code, city
  ) values (
    _link_id, _referrer, _user_agent, _device, _os, _browser, _country, _country_code, _city
  );

  return true;
end;
$$;

revoke all on function public.record_rate_limited_link_click(
  text, text, uuid, text, text, text, text, text, text, text, text
) from public, anon, authenticated;

grant execute on function public.record_rate_limited_link_click(
  text, text, uuid, text, text, text, text, text, text, text, text
) to service_role;