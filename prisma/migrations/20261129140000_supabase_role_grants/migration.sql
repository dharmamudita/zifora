-- Grant PostgreSQL schema & table privileges to Supabase API roles (RLS policies enforce row-level rules)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public read-only tables + pending checkout transaction insert for anon
GRANT SELECT ON TABLE
  "programs",
  "wakaf_assets",
  "mustahik",
  "transactions",
  "distribution_reports",
  "platform_settings"
TO anon;

GRANT INSERT ON TABLE "transactions" TO anon;

-- Full CRUD for authenticated ZIFORA admin users
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  "programs",
  "wakaf_assets",
  "mustahik",
  "transactions",
  "distribution_reports",
  "platform_settings"
TO authenticated;

-- Service role full table privileges
GRANT ALL ON TABLE
  "programs",
  "wakaf_assets",
  "mustahik",
  "transactions",
  "distribution_reports",
  "platform_settings"
TO service_role;

-- Ensure verify RPC & sequences remain executable
GRANT EXECUTE ON FUNCTION public.verify_zifora_transaction(TEXT) TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
