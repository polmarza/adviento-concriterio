-- Propuestas de apps para el calendario de adviento.
-- Solo se accede desde el servidor con la service_role: RLS activado y sin políticas
-- públicas, así que la clave anónima no puede leer ni escribir nada.

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- pending: esperando revisión · approved: tiene día · rejected: descartada
  -- backup: app de respaldo para días sin app aprobada (las mete Pol a mano)
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'backup')),
  day smallint unique check (day between 1 and 24),
  app_name text not null check (char_length(app_name) between 1 and 60),
  app_url text not null check (app_url ~ '^https?://'),
  description text not null check (char_length(description) between 1 and 240),
  category text,
  made_with text check (char_length(made_with) <= 80),
  try_it text check (char_length(try_it) <= 160),
  screenshot_url text,
  author_name text not null check (char_length(author_name) between 1 and 60),
  author_email text not null,
  author_role text check (char_length(author_role) <= 80),
  author_avatar_url text,
  linkedin text,
  github text,
  web text,
  x text,
  consent_at timestamptz,
  reviewed_at timestamptz,
  notified_at timestamptz,
  -- Solo una app aprobada puede tener día; las demás, ninguno.
  constraint day_only_when_approved check (day is null or status = 'approved')
);

create index if not exists submissions_status_idx on public.submissions (status);

alter table public.submissions enable row level security;

-- Bucket público para capturas y avatares (nombres aleatorios; solo se suben desde el servidor).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;
