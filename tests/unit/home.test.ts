// M-01 / M-02: la portada pinta 24 puertas y no contiene el contenido de ninguna.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeEach, describe, expect, it } from 'vitest';
import Calendar from '../../src/components/Calendar.astro';

describe('portada', () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
  });

  it('24 puertas con su estado y sin nombres de apps', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Calendar, {
      props: { current: 7, preview: false, canSubmit: false, repoUrl: 'https://github.com/x/y' },
    });
    expect(html.match(/class="door"/g)?.length).toBe(24);
    expect(html.match(/data-state="today"/g)?.length).toBe(1);
    expect(html.match(/data-state="open"/g)?.length).toBe(6);
    expect(html.match(/data-state="closed"/g)?.length).toBe(17);
    expect(html).not.toContain('App de ejemplo');
    expect(html).not.toContain('example.com');
  });

  it('sin formulario en modo plantilla (M-07)', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Calendar, {
      props: { current: 7, preview: false, canSubmit: false, repoUrl: 'https://github.com/x/y' },
    });
    expect(html).not.toContain('id="submit-form"');
  });

  it('con propuestas activas, la portada enlaza a /comparte y no lleva el formulario', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Calendar, {
      props: { current: 7, preview: false, canSubmit: true, repoUrl: 'https://github.com/x/y' },
    });
    expect(html).toContain('href="/comparte"');
    expect(html).not.toContain('id="submit-form"');
    expect(html).toContain('concriterio.blog/subscribe');
  });
});
