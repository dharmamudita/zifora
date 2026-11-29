-- Add donor transfer screenshot URL column to transactions
ALTER TABLE "transactions"
  ADD COLUMN IF NOT EXISTS "payment_proof_url" TEXT;

-- Safe RPC allowing public donors to attach a Cloudinary screenshot URL ONLY to their PENDING invoice
CREATE OR REPLACE FUNCTION public.attach_zifora_payment_proof(
  p_order_number TEXT,
  p_proof_url TEXT
)
RETURNS SETOF "transactions"
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trx "transactions"%ROWTYPE;
BEGIN
  IF p_proof_url IS NULL OR p_proof_url !~ '^https://[a-zA-Z0-9.-]+/.+' THEN
    RAISE EXCEPTION 'URL bukti transfer harus berupa tautan HTTPS yang valid.';
  END IF;

  SELECT * INTO v_trx
  FROM "transactions"
  WHERE order_number = p_order_number
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nomor invoice transaksi tidak ditemukan.';
  END IF;

  IF v_trx.status <> 'PENDING' THEN
    RAISE EXCEPTION 'Bukti transfer tidak dapat diubah karena transaksi sudah terverifikasi.';
  END IF;

  UPDATE "transactions"
  SET payment_proof_url = p_proof_url
  WHERE id = v_trx.id
  RETURNING * INTO v_trx;

  RETURN NEXT v_trx;
END;
$$;

GRANT EXECUTE ON FUNCTION public.attach_zifora_payment_proof(TEXT, TEXT)
  TO anon, authenticated, service_role;
