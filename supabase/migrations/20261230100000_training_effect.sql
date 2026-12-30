-- Training Effect aeróbico/anaeróbico (0–5) que registra el reloj en el FIT de la sesión,
-- y marca de «archivo FIT ya revisado». Aditiva e idempotente.
alter table public.activities add column if not exists aerobic_te real;
alter table public.activities add column if not exists anaerobic_te real;
alter table public.activities add column if not exists fit_checked_at timestamptz;
