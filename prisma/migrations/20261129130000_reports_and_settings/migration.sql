-- CreateTable: Distribution Reports (Berita Acara Penyaluran)
CREATE TABLE "distribution_reports" (
    "id" TEXT NOT NULL,
    "doc_number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "report_date" TEXT NOT NULL,
    "partner" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Selesai Disalurkan',
    "summary" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "distribution_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Platform Settings (Parameter Nisab, Fitrah, Rasio Penyaluran)
CREATE TABLE "platform_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "gold_price_per_gram" BIGINT NOT NULL DEFAULT 1350000,
    "fitrah_per_soul" BIGINT NOT NULL DEFAULT 45000,
    "disbursement_ratio_pct" INTEGER NOT NULL DEFAULT 91,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "distribution_reports_doc_number_key" ON "distribution_reports"("doc_number");
CREATE INDEX "distribution_reports_created_at_idx" ON "distribution_reports"("created_at" DESC);

-- Seed single default configuration row (operational parameter only, no fake sample records)
INSERT INTO "platform_settings" ("id", "gold_price_per_gram", "fitrah_per_soul", "disbursement_ratio_pct")
VALUES ('default', 1350000, 45000, 91)
ON CONFLICT ("id") DO NOTHING;

-- Enable Row Level Security
ALTER TABLE "distribution_reports" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "platform_settings" ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public read distribution_reports" ON "distribution_reports"
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public read platform_settings" ON "platform_settings"
  FOR SELECT TO anon, authenticated USING (true);

-- Admin Full Management Policies
CREATE POLICY "Admin manage distribution_reports" ON "distribution_reports"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admin manage platform_settings" ON "platform_settings"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Enable Realtime Replication
ALTER TABLE "distribution_reports" REPLICA IDENTITY FULL;
ALTER TABLE "platform_settings" REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "distribution_reports";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "platform_settings";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END
$$;
