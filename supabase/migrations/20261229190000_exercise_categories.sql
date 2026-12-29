-- =====================================================================
-- Categorías de ejercicio registradas por el reloj (FIT «exercise_category»)
-- Aditiva e idempotente. null = aún sin comprobar; {} = sin ejercicios.
-- La app las traduce a grupos musculares (estimación, no medida).
-- =====================================================================
alter table public.activities add column if not exists exercise_categories smallint[];
