-- Raise the free delivery threshold to NPR 20,000 without changing order,
-- inventory, customer upsert, coupon, or idempotency behaviour.
UPDATE public.store_settings
SET value = jsonb_set(COALESCE(value, '{}'::jsonb), '{freeShippingThreshold}', '20000'::jsonb, true),
    updated_at = NOW()
WHERE key = 'general';

-- The four original sample reviews were placeholders; keep them out of the
-- public verified-purchase feed while preserving them for admin reference.
UPDATE public.reviews
SET is_approved = false,
    verified = false
WHERE id IN ('REV-001', 'REV-002', 'REV-003', 'REV-004');

REVOKE ALL ON FUNCTION public.process_cod_checkout(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_cod_checkout(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT) TO service_role;
