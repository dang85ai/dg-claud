# Spond manager service

This directory mirrors the deployed Supabase `spond-api` service. The website is built and published by `.github/workflows/netlify-deploy.yml`; that workflow runs the origin regression checks before deploying the frontend to Netlify.

The service runs on Supabase, not Netlify. A Netlify frontend build does not deploy this Edge Function. Deploy the source here to Supabase project `sgoxywyhaketjmdmkzhm` when changing backend behavior. Keep its existing internal manager/MFA authorization and `verify_jwt=false` gateway configuration.

The exact allowed production origin is `https://caledonunited2018girls.ca`. Legacy Netlify production and hexadecimal deploy URLs remain supported. Unrelated origins are rejected. No Spond credentials belong in this repository; they remain server-side secrets.

Run `node supabase/functions/spond-api/origins.test.mjs` to verify the origin rules and OPTIONS responses. Preview is read-only. Run Sync Now imports schedule data into Supabase immediately; schedule data changes do not require a frontend rebuild.
