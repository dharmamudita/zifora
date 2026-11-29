-- CreateTable
CREATE TABLE "programs" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "target_amount" BIGINT NOT NULL,
    "collected_amount" BIGINT NOT NULL DEFAULT 0,
    "image_url" TEXT NOT NULL,
    "location_name" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "beneficiary_count" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wakaf_assets" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "asset_type" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "area_sqm" INTEGER,
    "estimated_value" BIGINT NOT NULL,
    "yield_monthly" BIGINT,
    "manager_nazhir" TEXT NOT NULL,
    "documentation_photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "progress_percentage" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PROGRES',
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wakaf_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mustahik" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "nik_masked" TEXT NOT NULL,
    "asnaf_category" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "verification_status" TEXT NOT NULL DEFAULT 'MENUNGGU',
    "assistance_received_amount" BIGINT NOT NULL DEFAULT 0,
    "story" TEXT NOT NULL,

    CONSTRAINT "mustahik_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "order_number" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "program_title" TEXT NOT NULL,
    "program_type" TEXT NOT NULL,
    "donor_name" TEXT NOT NULL,
    "donor_email" TEXT NOT NULL,
    "donor_phone" TEXT NOT NULL,
    "base_amount" BIGINT NOT NULL,
    "unique_code" INTEGER NOT NULL,
    "total_amount" BIGINT NOT NULL,
    "payment_method" TEXT NOT NULL DEFAULT 'QRIS_DANA',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "is_anonymous" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMPTZ(6),

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "programs_slug_key" ON "programs"("slug");
CREATE INDEX "programs_category_idx" ON "programs"("category");
CREATE INDEX "programs_status_idx" ON "programs"("status");
CREATE INDEX "mustahik_asnaf_category_idx" ON "mustahik"("asnaf_category");
CREATE INDEX "mustahik_verification_status_idx" ON "mustahik"("verification_status");
CREATE UNIQUE INDEX "transactions_order_number_key" ON "transactions"("order_number");
CREATE INDEX "transactions_program_id_idx" ON "transactions"("program_id");
CREATE INDEX "transactions_status_idx" ON "transactions"("status");
CREATE INDEX "transactions_created_at_idx" ON "transactions"("created_at" DESC);

-- Enable Row Level Security (Supabase API Access Control)
ALTER TABLE "programs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "wakaf_assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "mustahik" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "transactions" ENABLE ROW LEVEL SECURITY;

-- Public Read Access (for Transparansi, Peta GIS, Program Showcase, & Receipt Lookup)
CREATE POLICY "Public read programs" ON "programs"
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public read wakaf_assets" ON "wakaf_assets"
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public read mustahik" ON "mustahik"
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public read transactions" ON "transactions"
  FOR SELECT TO anon, authenticated USING (true);

-- Public Checkout Insert (Pending Donations Only)
CREATE POLICY "Public create pending transaction" ON "transactions"
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'PENDING');

-- Admin Full Management (Authenticated Supabase Admin Users)
CREATE POLICY "Admin manage programs" ON "programs"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admin manage wakaf_assets" ON "wakaf_assets"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admin manage mustahik" ON "mustahik"
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admin update delete transactions" ON "transactions"
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Admin delete transactions" ON "transactions"
  FOR DELETE TO authenticated USING (true);

-- Atomic Transaction Verification RPC (updates invoice & increments program collected_amount)
CREATE OR REPLACE FUNCTION public.verify_zifora_transaction(p_order_number TEXT)
RETURNS SETOF "transactions"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trx "transactions"%ROWTYPE;
BEGIN
  SELECT * INTO v_trx
  FROM "transactions"
  WHERE order_number = p_order_number
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_trx.status <> 'VERIFIED' THEN
    UPDATE "transactions"
    SET status = 'VERIFIED',
        verified_at = COALESCE(verified_at, NOW())
    WHERE id = v_trx.id
    RETURNING * INTO v_trx;

    UPDATE "programs"
    SET collected_amount = collected_amount + v_trx.base_amount
    WHERE id = v_trx.program_id;
  END IF;

  RETURN NEXT v_trx;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_zifora_transaction(TEXT) TO anon, authenticated;

-- Enable Supabase Realtime replication across all 4 tables
ALTER TABLE "programs" REPLICA IDENTITY FULL;
ALTER TABLE "wakaf_assets" REPLICA IDENTITY FULL;
ALTER TABLE "mustahik" REPLICA IDENTITY FULL;
ALTER TABLE "transactions" REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "programs";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "wakaf_assets";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "mustahik";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE "transactions";
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END
$$;
