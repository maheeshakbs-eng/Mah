create function admin_analytics() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  return json_build_object(
    'views', (select count(*) from post_views),
    'today', (select count(*) from post_views where day = current_date),
    'visitors', (select count(distinct visitor_hash) from post_views),
    'reactions', (select count(*) from reactions),
    'pending', (select count(*) from comments where status = 'pending'),
    'daily', (select json_agg(json_build_object('day', d::date, 'n', (select count(*) from post_views where day = d::date)) order by d)
              from generate_series(current_date - 13, current_date, interval '1 day') d),
    'top', coalesce((select json_agg(t) from (
              select p.title, (select count(*) from post_views v where v.post_id = p.id) as views,
                     (select count(*) from reactions r where r.post_id = p.id) as reactions
              from posts p order by views desc limit 5) t), '[]'::json));
end $$;
revoke execute on function admin_analytics() from public, anon;
grant execute on function admin_analytics() to authenticated;
