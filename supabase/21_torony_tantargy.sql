-- Toronyostrom: a kérdések csak a kiválasztott tantárgyból (p_cfg.subject = 'tortenelem' | 'foldrajz') jönnek.
-- (A ladder_start függvény szövegében cseréli a tantárgy-szűrést; többször lefuttatva sem árt.)
do $mig$
declare d text;
begin
  d := pg_get_functiondef('public.ladder_start(uuid, jsonb)'::regprocedure);
  if position('subj text' in d) > 0 then return; end if;
  d := replace(d, 'cats text[]; eras int[]; lvl text; diff text; uselex boolean;', 'cats text[]; eras int[]; lvl text; diff text; uselex boolean; subj text;');
  d := replace(d, E'  uselex := coalesce((p_cfg->>''lex'')::boolean, true);',
    E'  uselex := coalesce((p_cfg->>''lex'')::boolean, true);\n  subj := case when p_cfg->>''subject'' = ''foldrajz'' then ''foldrajz'' else ''tortenelem'' end;\n  if subj = ''foldrajz'' then eras := ''{}''; end if;');
  d := replace(d, E'   where jsonb_array_length(x->''o'') >= 2\n',
    E'   where jsonb_array_length(x->''o'') >= 2\n     and coalesce((select mm.subject from public.materials mm where mm.id = mc.material_id), ''tortenelem'') = subj\n');
  d := replace(d, 'where l0.s = ''tortenelem'' and', 'where l0.s = subj and');
  execute d;
end $mig$;
