export interface SocialLink {
  label: string;
  url: string;
}

/** Lo que ve el visitante al abrir una puerta. */
export interface DayApp {
  day: number;
  name: string;
  url: string;
  description: string;
  category?: string;
  madeWith?: string;
  tryIt?: string;
  screenshot?: string;
  author: {
    name: string;
    role?: string;
    avatar?: string;
    links: SocialLink[];
  };
}

/** Propuesta tal como llega del formulario, ya validada. */
export interface SubmissionInput {
  appName: string;
  appUrl: string;
  description: string;
  category: string | null;
  madeWith: string | null;
  tryIt: string | null;
  /** Imagen externa (og:image) si no se sube una propia. */
  screenshotUrl: string | null;
  authorName: string;
  authorEmail: string;
  authorRole: string | null;
  linkedin: string | null;
  github: string | null;
  web: string | null;
  x: string | null;
}

export interface Submission extends SubmissionInput {
  id: string;
  status: 'pending' | 'approved' | 'rejected' | 'backup';
  day: number | null;
  avatarUrl: string | null;
}
