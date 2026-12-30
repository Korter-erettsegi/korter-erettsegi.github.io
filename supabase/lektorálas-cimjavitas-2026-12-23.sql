-- KorTér lektorálási címjavítás, 2026-12-23
-- Csak címeket és témajelölést javít, tartalmat nem töröl és nem rejt el.
-- A DEMIK anyag megmarad, csak egyetemi anyagként különül el a történelem érettségi témalistától.
update public.materials set title = 'T01 · 1. Az ókor' where title = '1. Az ókor és kultúrája';
update public.materials set title = 'T02 · 2. A középkor' where title = '2. Középkor';
update public.materials set title = 'T02 · 2. A középkor, a magyar állam megteremtése és virágkora' where title = '3. A középkori magyar állam megteremtése és virágkora';
update public.materials set title = 'T03 · 3. A kora újkor, szellemi, társadalmi és politikai változások' where title like '4. Szellemi%';
update public.materials set title = 'T03 · 3. A kora újkor, Magyarország a Habsburg Birodalomban' where title = '5. Magyarország a Habsburg Birodalomban';
update public.materials set title = 'T04 · 4. Az újkor, polgári átalakulás, nemzetállamok és imperializmus' where title = '6. A polgári átalakulás, a nemzetállamok és az imperializmus kora';
update public.materials set title = 'T04 · 4. Az újkor, a polgárosodás Magyarországon' where title = '7. A polgárosodás kezdetei és kibontakozása Magyarországon';
update public.materials set title = 'T05 és T06 · 5. A világháborúk kora és 6. A hidegháború kora' where title = '8. Az első világháborútól a kétpólusú világ felbomlásáig';
update public.materials set title = 'T05 · 5. A világháborúk kora, Magyarország' where title = '9. Magyarország története az első világháborútól a második világháborús összeomlásig';
update public.materials set title = 'T06 · 6. A hidegháború kora, Magyarország 1945-től a rendszerváltoztatásig' where title = '10. Magyarország 1945-től a rendszerváltásig';
update public.materials set title = 'T07 · 7. A jelenkor' where title = '11. Jelenkor';
update public.materials set title = 'T07 · 7. A jelenkor, 7.2 Politikai intézmények' where title = '12. Állampolgári ismeretek';
update public.materials set topic = 'Egyetemi anyag, DEMIK, nem érettségi témakör' where title = 'Mesterséges intelligencia a kutatásban';
select title, topic from public.materials where title like 'T0%' or title like '%DEMIK%' order by title;
