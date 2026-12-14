create schema if not exists classroom;
revoke all on schema classroom from public, anon, authenticated;
create table if not exists classroom.rooms (
 id uuid primary key, expires timestamptz not null default now() + interval '1 hour',
 words jsonb not null default '{}'::jsonb
);
alter table classroom.rooms enable row level security;

-- Substitute the SHA-256 hex digest of the server's room credential before applying.
-- Never store the presenter key or room credential in a migration.
create or replace function public.dream_room(secret text, action text, room uuid, participant uuid, word text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
 if encode(sha256(convert_to(secret,'UTF8')), 'hex') is distinct from 'de5e27e36eb16571654e6f82cff45c91f3814cc61b1aaae2adde76f7c5bcb6d7' then
   raise exception 'Access denied';
 end if;
 if action = 'open' then
   insert into classroom.rooms(id) values(room);
   return 'true';
 elsif action = 'close' then
   delete from classroom.rooms where id = room returning jsonb_path_query_array(words,'$.*') into result;
   return result;
 elsif action = 'submit' and participant is not null and char_length(word) between 1 and 32 then
   update classroom.rooms set words = words || jsonb_build_object(participant::text, word)
    where id = room and expires > now() and not (words ? participant::text)
      and jsonb_array_length(jsonb_path_query_array(words,'$.*')) < 100;
   return to_jsonb(found);
 elsif action = 'read' then
   select jsonb_path_query_array(words,'$.*') into result from classroom.rooms where id = room and expires > now();
   return result;
 end if;
 raise exception 'Invalid request';
end $$;
revoke all on function public.dream_room(text,text,uuid,uuid,text) from public,authenticated;
grant execute on function public.dream_room(text,text,uuid,uuid,text) to anon;

create table if not exists classroom.quiz_rooms (
  code text primary key check (code ~ '^[A-Z0-9]{4,8}$'),
  expires timestamptz not null default now() + interval '2 hours',
  state jsonb not null default '{"phase":"lobby","questionIdx":0,"questionStartedAt":0,"counts":[0,0,0,0],"roster":[],"leaderboard":[]}'::jsonb,
  players jsonb not null default '{}'::jsonb,
  answers jsonb not null default '{}'::jsonb
);
alter table classroom.quiz_rooms enable row level security;

create or replace function public.quiz_room(secret text, action text, room_code text, payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  row_rec classroom.quiz_rooms%rowtype;
  cid text;
  ans_key text;
  p_entry jsonb;
begin
  if encode(sha256(convert_to(secret, 'UTF8')), 'hex') is distinct from 'de5e27e36eb16571654e6f82cff45c91f3814cc61b1aaae2adde76f7c5bcb6d7' then
    raise exception 'Access denied';
  end if;

  if room_code is null or room_code !~ '^[A-Z0-9]{4,8}$' then
    raise exception 'Invalid room code';
  end if;

  if action = 'open' then
    insert into classroom.quiz_rooms(code, expires, state, players, answers)
    values (
      room_code,
      now() + interval '2 hours',
      '{"phase":"lobby","questionIdx":0,"questionStartedAt":0,"counts":[0,0,0,0],"roster":[],"leaderboard":[]}'::jsonb,
      '{}'::jsonb,
      '{}'::jsonb
    )
    on conflict (code) do update
      set expires = now() + interval '2 hours',
          state = excluded.state,
          players = '{}'::jsonb,
          answers = '{}'::jsonb;
    return jsonb_build_object('ok', true, 'code', room_code);

  elsif action = 'host_update' then
    update classroom.quiz_rooms
       set state = coalesce(payload, state),
           expires = now() + interval '2 hours'
     where code = room_code and expires > now();
    return jsonb_build_object('ok', found);

  elsif action = 'host_read' then
    select * into row_rec from classroom.quiz_rooms where code = room_code and expires > now();
    if not found then
      return null;
    end if;
    return jsonb_build_object('state', row_rec.state, 'players', row_rec.players, 'answers', row_rec.answers);

  elsif action = 'state' then
    select * into row_rec from classroom.quiz_rooms where code = room_code and expires > now();
    if not found then
      return null;
    end if;
    return jsonb_build_object(
      'state', row_rec.state,
      'totalPlayers', (select count(*) from jsonb_object_keys(row_rec.players))
    );

  elsif action = 'join' then
    cid := left(coalesce(payload->>'clientId', ''), 48);
    if cid = '' then
      raise exception 'Invalid participant';
    end if;
    p_entry := jsonb_build_object(
      'clientId', cid,
      'name', left(coalesce(nullif(btrim(payload->>'name'), ''), 'Katılımcı'), 24),
      'avatarDna', left(coalesce(payload->>'avatarDna', ''), 48),
      'ts', coalesce((payload->>'ts')::bigint, 0)
    );
    update classroom.quiz_rooms
       set players = case
         when players ? cid or (select count(*) from jsonb_object_keys(players)) < 120
           then players || jsonb_build_object(cid, p_entry)
         else players
       end
     where code = room_code and expires > now()
     returning * into row_rec;
    if not found then
      return null;
    end if;
    return jsonb_build_object('ok', true, 'state', row_rec.state);

  elsif action = 'answer' then
    cid := left(coalesce(payload->>'clientId', ''), 48);
    if cid = '' or payload->>'questionIdx' is null or payload->>'choice' is null then
      raise exception 'Invalid answer';
    end if;
    ans_key := (payload->>'questionIdx') || ':' || cid;
    p_entry := jsonb_build_object(
      'clientId', cid,
      'name', left(coalesce(nullif(btrim(payload->>'name'), ''), 'Katılımcı'), 24),
      'avatarDna', left(coalesce(payload->>'avatarDna', ''), 48),
      'ts', 0
    );
    update classroom.quiz_rooms
       set players = case
             when not (players ? cid) and (select count(*) from jsonb_object_keys(players)) < 120
               then players || jsonb_build_object(cid, p_entry)
             else players
           end,
           answers = case
             when not (answers ? ans_key)
               then answers || jsonb_build_object(ans_key, payload)
             else answers
           end
     where code = room_code and expires > now();
    return jsonb_build_object('ok', found);

  elsif action = 'close' then
    delete from classroom.quiz_rooms where code = room_code;
    return jsonb_build_object('ok', true);
  end if;

  raise exception 'Invalid request';
end $$;

revoke all on function public.quiz_room(text, text, text, jsonb) from public, authenticated;
grant execute on function public.quiz_room(text, text, text, jsonb) to anon;
