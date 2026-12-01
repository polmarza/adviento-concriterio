// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// En local, carga .env.local en process.env para que las rutas de servidor lean
// las mismas variables que en Vercel (allí ya vienen en el entorno).
for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // El archivo no existe: modo plantilla o variables ya en el entorno.
  }
}

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: 'server',
  // La aprobación copia la imagen de la app a Supabase; la captura puede tardar.
  adapter: vercel({ maxDuration: 30 }),
  security: { checkOrigin: true },
  devToolbar: { enabled: false },
});
