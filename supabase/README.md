# supabase

- `migrations/`: schema and RLS. Created and applied with the Supabase CLI only, never by hand in the dashboard. RLS on every table.
- `functions/`: edge functions (rest-mode gestation, the Salon, capture ingest).

`config.toml` is not here yet. Run `supabase init` here once the Supabase project is chosen.
