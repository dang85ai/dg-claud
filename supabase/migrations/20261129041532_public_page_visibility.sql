-- Page switches are public; existing MFA-admin policies continue to control writes.
insert into public.site_settings (key,value) values ('public_page_visibility','{"kit":false,"order":false}'::jsonb) on conflict (key) do nothing;
create policy site_settings_public_page_visibility_read on public.site_settings for select to anon, authenticated using (key = 'public_page_visibility');
