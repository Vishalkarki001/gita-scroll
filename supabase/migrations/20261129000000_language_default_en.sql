-- English is now the app's default language (Hinglish was retired as a UI language).
-- New accounts start in English; existing rows still on the old default move to English.
-- The app records the language a member actually reads in (src/lib/sync.ts).
alter table public.user_settings alter column language set default 'en';
update public.user_settings set language = 'en' where language = 'hl';
