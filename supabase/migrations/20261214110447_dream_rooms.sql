create schema if not exists classroom;
revoke all on schema classroom from public, anon, authenticated;
create table classroom.rooms (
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
 if encode(sha256(convert_to(secret,'UTF8')), 'hex') is distinct from 'e946dca8dd1239ec1dde90ac7c758a5aa298ff0f72eadf4e6cdbd73a6e30409f' then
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
create extension if not exists pg_cron;
select cron.schedule('expire-dream-rooms','*/5 * * * *', 'delete from classroom.rooms where expires <= now()');
