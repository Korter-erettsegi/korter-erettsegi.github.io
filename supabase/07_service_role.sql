-- A szerveroldali MI-függvény (kortar-ai) a service_role szerepkörrel olvas.
-- Ha a táblákon nincs joga, a tanári belépést nem tudja ellenőrizni ("Lépj be újra.").
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
