import { getConfig } from '../config';
import type { DayApp, Submission, SubmissionInput } from '../types';
import { jsonRepo } from './json';
import { supabaseRepo } from './supabase';

export interface UploadedFile {
  bytes: ArrayBuffer;
  type: string;
}

/** Lo que el calendario necesita de los datos, venga de Supabase o del JSON de ejemplo. */
export interface Repo {
  /** App de un día: la aprobada, o la de respaldo si no hay. */
  getApp(day: number): Promise<DayApp | null>;
}

/** Operaciones que solo existen con base de datos. */
export interface SubmissionRepo extends Repo {
  createSubmission(
    input: SubmissionInput,
    files: { screenshot?: UploadedFile; avatar?: UploadedFile },
  ): Promise<string>;
  getSubmission(id: string): Promise<Submission | null>;
  /** Días que ya tienen una app aprobada. */
  takenDays(): Promise<number[]>;
  /** Aprueba y asigna la siguiente puerta libre. Devuelve el día o null si no queda. */
  approve(id: string, current: number): Promise<number | null>;
  reject(id: string): Promise<void>;
  /** Apps aprobadas para un día que aún no han avisado a su autor. */
  pendingNotifications(day: number): Promise<Submission[]>;
  markNotified(id: string): Promise<void>;
}

export function getRepo(): Repo {
  const config = getConfig();
  return config.hasDb ? supabaseRepo(config) : jsonRepo();
}

export function getSubmissionRepo(): SubmissionRepo | null {
  const config = getConfig();
  return config.hasDb ? supabaseRepo(config) : null;
}
