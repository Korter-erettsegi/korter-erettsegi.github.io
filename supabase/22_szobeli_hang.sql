-- Szóbeli tételek felolvasása MP3-ban: a kész hangrészek nyilvántartása (oral_topics.data.audio[k] = { h, path }).
-- A hangfájlokat a kortar-ai függvény tölti fel a 'tananyag' tárhely hang/szobeli/<tétel>/ mappájába.
create or replace function public.oral_audio_set(p_topic uuid, p_k int, p_val jsonb) returns void
language sql security definer set search_path = public as $$
  update public.oral_topics
     set data = jsonb_set(case when jsonb_typeof(data->'audio') = 'object' then data else data || '{"audio":{}}'::jsonb end, array['audio', p_k::text], p_val, true)
   where id = p_topic;
$$;
revoke all on function public.oral_audio_set(uuid, int, jsonb) from public, anon, authenticated;
grant execute on function public.oral_audio_set(uuid, int, jsonb) to service_role;
