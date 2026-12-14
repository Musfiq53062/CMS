create table public.folio_profile (
 id int primary key check (id=1),
 intro text not null, about text not null, teaching text not null,
 honors text not null, skills text not null
);
alter table public.folio_profile enable row level security;
revoke all on public.folio_profile from public,anon,authenticated;
grant select on public.folio_profile to anon,authenticated;
grant update(intro,about,teaching,honors,skills) on public.folio_profile to authenticated;
create policy profile_read on public.folio_profile for select to anon,authenticated using(true);
create policy profile_edit on public.folio_profile for update to authenticated using ((select public.folio_admin())) with check ((select public.folio_admin()));
create unique index folio_one_owner on folio_private.owners ((true));
insert into public.folio_profile values (1,
'I study machine learning at AIUB in Dhaka. My research asks how electricity supply constraints affect outages across Bangladesh. I also build software with C# and SQL.',
'I’m a Computer Science and Engineering undergraduate at American International University–Bangladesh. My work combines explainable machine learning, Bangla language processing and computer vision. I’m interested in research and software engineering internships.',
'Over roughly three years of private and peer tutoring, I’ve taught school mathematics, science and ICT, and helped university students work through programming, data structures, databases and algorithms.',
'Dean’s List honors at AIUB
General-grade scholarships at the PSC, JSC, SSC and HSC levels
PawSight selected for the second round of AIUB IRPC 2026, among 30 teams from 156 submissions
HackerRank SQL (Basic) · March 2025
AIMD Symposium · AIUB · July 2026
Trust, Transparency, and Optimization seminar · AIUB · April 2026',
'Python, scikit-learn, SHAP, pandas, OpenCV, C#, .NET, SQL, MySQL, Java, PHP, JavaScript, Git');
