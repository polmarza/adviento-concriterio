# Modelo de datos

Actualizar este archivo cada vez que se añada, modifique o elimine una tabla o un campo. Las
migraciones viven en `supabase/migrations/` y se aplican al hacer push a `main` (integración de
Supabase con GitHub).

---

## Entidades principales

### submissions

Una fila por app: propuestas de la comunidad, apps aprobadas (con su día) y apps de respaldo.
RLS activado y **sin políticas**: solo el servidor la lee y escribe, con la clave secreta.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid (PK) | Identificador; va firmado en los enlaces de revisión |
| created_at | timestamptz | Fecha de la propuesta; ordena las apps de respaldo |
| status | text | `pending`, `approved`, `rejected` o `backup` |
| day | smallint, único, 1–24 | Puerta asignada. Solo puede tenerlo una fila `approved` |
| app_name | text (1–60) | Nombre de la app |
| app_url | text (`^https?://`) | Enlace a la app |
| description | text (1–240) | Qué hace y para quién |
| category | text | Una de las categorías del formulario |
| made_with | text (≤80) | Con qué se hizo (opcional) |
| try_it | text (≤160) | Reto "pruébala haciendo…" (opcional) |
| screenshot_url | text | Imagen de la app: en el bucket tras aprobar, o la og:image |
| author_name | text (1–60) | Nombre público del creador |
| author_email | text | **Privado**: nunca sale por la API |
| author_role | text (≤80) | A qué se dedica (opcional) |
| author_avatar_url | text | Foto en el bucket (opcional) |
| linkedin, github, web, x | text | Enlaces públicos (solo http/https) |
| consent_at | timestamptz | Cuándo aceptó publicar sus datos (null en filas añadidas a mano) |
| reviewed_at | timestamptz | Cuándo se aprobó o descartó |
| notified_at | timestamptz | Cuándo se avisó al creador de que su puerta se abrió |

### Storage: bucket `uploads`

Público para lectura, con nombres aleatorios (`screenshots/<uuid>.jpg`, `avatars/<uuid>.jpg`),
máximo 2 MB y solo PNG, JPEG, WEBP y GIF. Solo se sube desde el servidor.

---

## Relaciones entre entidades

No hay relaciones: una sola tabla. El día es único entre las filas aprobadas, y una app de respaldo
se elige por día de forma determinista (`(día - 1) % número de respaldos`).

---

## Ciclo de vida de una fila

```
pending ──aprobar──▶ approved (con day = siguiente puerta libre a partir de mañana)
   └────descartar──▶ rejected
backup  (insertada a mano; cubre días sin app aprobada)
```

Para corregir un texto o mover una app de día, se edita la fila en el editor de tablas de Supabase.
