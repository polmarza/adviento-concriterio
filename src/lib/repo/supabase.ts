import { randomUUID } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { nextFreeDay, pickBackup } from '../assign';
import { fetchPublicImage } from '../metadata';
import type { Config } from '../config';
import type { DayApp, SocialLink, Submission } from '../types';
import { safeUrl } from '../validate';
import type { SubmissionRepo, UploadedFile } from './index';

const TABLE = 'submissions';
const BUCKET = 'uploads';

interface Row {
  id: string;
  status: Submission['status'];
  day: number | null;
  app_name: string;
  app_url: string;
  description: string;
  category: string | null;
  made_with: string | null;
  try_it: string | null;
  screenshot_url: string | null;
  author_name: string;
  author_email: string;
  author_role: string | null;
  author_avatar_url: string | null;
  linkedin: string | null;
  github: string | null;
  web: string | null;
  x: string | null;
}

const PUBLIC_COLUMNS =
  'id,status,day,app_name,app_url,description,category,made_with,try_it,screenshot_url,author_name,author_role,author_avatar_url,linkedin,github,web,x';

/** Captura automática si el creador no subió una (S-04). */
export function autoScreenshot(appUrl: string): string {
  const params = new URLSearchParams({
    url: appUrl,
    screenshot: 'true',
    meta: 'false',
    embed: 'screenshot.url',
    'screenshot.type': 'jpeg',
    'viewport.width': '1280',
    'viewport.height': '720',
    'viewport.deviceScaleFactor': '1',
  });
  return `https://api.microlink.io/?${params}`;
}

function toDayApp(row: Omit<Row, 'author_email'>, day: number): DayApp {
  const links: SocialLink[] = [];
  const add = (label: string, url: string | null) => {
    const safe = safeUrl(url);
    if (safe) links.push({ label, url: safe });
  };
  add('LinkedIn', row.linkedin);
  add('GitHub', row.github);
  add('X', row.x);
  add('Web', row.web);
  return {
    day,
    name: row.app_name,
    url: row.app_url,
    description: row.description,
    category: row.category ?? undefined,
    madeWith: row.made_with ?? undefined,
    tryIt: row.try_it ?? undefined,
    screenshot: safeUrl(row.screenshot_url) ?? autoScreenshot(row.app_url),
    author: {
      name: row.author_name,
      role: row.author_role ?? undefined,
      avatar: safeUrl(row.author_avatar_url),
      links,
    },
  };
}

function toSubmission(row: Row): Submission {
  return {
    id: row.id,
    status: row.status,
    day: row.day,
    appName: row.app_name,
    appUrl: row.app_url,
    description: row.description,
    category: row.category,
    madeWith: row.made_with,
    tryIt: row.try_it,
    authorName: row.author_name,
    authorEmail: row.author_email,
    authorRole: row.author_role,
    linkedin: row.linkedin,
    github: row.github,
    web: row.web,
    x: row.x,
    screenshotUrl: row.screenshot_url,
    avatarUrl: row.author_avatar_url,
  };
}

const EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

async function upload(db: SupabaseClient, folder: string, file: UploadedFile): Promise<string> {
  const path = `${folder}/${randomUUID()}.${EXT[file.type] ?? 'img'}`;
  const { error } = await db.storage
    .from(BUCKET)
    .upload(path, file.bytes, { contentType: file.type, upsert: false });
  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Guarda una copia de la imagen de la app en nuestro bucket: así no depende de que la
 * og:image siga existiendo ni del servicio de capturas. Si falla, se queda como estaba.
 */
export async function persistScreenshot(db: SupabaseClient, config: Config, id: string): Promise<void> {
  const { data } = await db.from(TABLE).select('app_url,screenshot_url').eq('id', id).maybeSingle();
  if (!data) return;
  const current = data.screenshot_url as string | null;
  if (current && config.supabaseUrl && current.startsWith(`${config.supabaseUrl}/storage/`)) return;
  try {
    const image = await fetchPublicImage(current ?? autoScreenshot(data.app_url as string), 20000);
    const url = await upload(db, 'screenshots', image);
    await db.from(TABLE).update({ screenshot_url: url }).eq('id', id);
  } catch (err) {
    console.warn('[screenshot] no se pudo guardar la imagen', id, err);
  }
}

export function supabaseRepo(config: Config): SubmissionRepo {
  const db = createClient(config.supabaseUrl!, config.supabaseKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function takenDays(): Promise<number[]> {
    const { data, error } = await db
      .from(TABLE)
      .select('day')
      .eq('status', 'approved')
      .not('day', 'is', null);
    if (error) throw error;
    return (data ?? []).map((r) => r.day as number);
  }

  return {
    takenDays,

    async getApp(day) {
      const { data: approved, error } = await db
        .from(TABLE)
        .select(PUBLIC_COLUMNS)
        .eq('status', 'approved')
        .eq('day', day)
        .maybeSingle();
      if (error) throw error;
      if (approved) return toDayApp(approved as unknown as Row, day);

      const { data: backups, error: backupError } = await db
        .from(TABLE)
        .select(PUBLIC_COLUMNS)
        .eq('status', 'backup')
        .order('created_at', { ascending: true });
      if (backupError) throw backupError;
      const backup = pickBackup(day, (backups ?? []) as unknown as Row[]);
      return backup ? toDayApp(backup, day) : null;
    },

    async createSubmission(input, files) {
      const screenshotUrl = files.screenshot
        ? await upload(db, 'screenshots', files.screenshot)
        : input.screenshotUrl;
      const avatarUrl = files.avatar ? await upload(db, 'avatars', files.avatar) : null;
      const { data, error } = await db
        .from(TABLE)
        .insert({
          app_name: input.appName,
          app_url: input.appUrl,
          description: input.description,
          category: input.category,
          made_with: input.madeWith,
          try_it: input.tryIt,
          author_name: input.authorName,
          author_email: input.authorEmail,
          author_role: input.authorRole,
          linkedin: input.linkedin,
          github: input.github,
          web: input.web,
          x: input.x,
          screenshot_url: screenshotUrl,
          author_avatar_url: avatarUrl,
          consent_at: new Date().toISOString(),
        })
        .select('id')
        .single();
      if (error) throw error;
      return data.id as string;
    },

    async getSubmission(id) {
      const { data, error } = await db.from(TABLE).select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? toSubmission(data as Row) : null;
    },

    async approve(id, current) {
      // Varias aprobaciones casi a la vez pueden pedir el mismo día: el índice único
      // de "day" lo impide y aquí se reintenta con el siguiente.
      for (let attempt = 0; attempt < 5; attempt++) {
        const day = nextFreeDay(await takenDays(), current);
        if (day === null) return null;
        const { data, error } = await db
          .from(TABLE)
          .update({ status: 'approved', day, reviewed_at: new Date().toISOString() })
          .eq('id', id)
          .eq('status', 'pending')
          .select('day');
        if (error) {
          if (error.code === '23505') continue; // día ocupado por otra aprobación
          throw error;
        }
        if (!data || data.length === 0) throw new Error('La propuesta ya no está pendiente.');
        await persistScreenshot(db, config, id);
        return day;
      }
      throw new Error('No se pudo asignar un día; inténtalo de nuevo.');
    },

    async reject(id) {
      const { error } = await db
        .from(TABLE)
        .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
        .eq('id', id)
        .eq('status', 'pending');
      if (error) throw error;
    },

    async pendingNotifications(day) {
      const { data, error } = await db
        .from(TABLE)
        .select('*')
        .eq('status', 'approved')
        .eq('day', day)
        .is('notified_at', null);
      if (error) throw error;
      return (data ?? []).map((r) => toSubmission(r as Row));
    },

    async markNotified(id) {
      const { error } = await db
        .from(TABLE)
        .update({ notified_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
    },
  };
}
