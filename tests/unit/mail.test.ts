import { describe, expect, it } from 'vitest';
import { getConfig } from '../../src/lib/config';
import { dayOpenEmail } from '../../src/lib/mail';
import type { Submission } from '../../src/lib/types';
import { site } from '../../src/site.config';

const submission: Submission = {
  id: 'x',
  status: 'approved',
  day: 7,
  avatarUrl: null,
  appName: 'App <b>rara</b>',
  appUrl: 'https://example.com',
  description: 'Una app',
  category: null,
  madeWith: null,
  tryIt: null,
  screenshotUrl: null,
  authorName: 'Ana "Dev"',
  authorEmail: 'ana@example.com',
  authorRole: null,
  linkedin: null,
  github: null,
  web: null,
  x: null,
};

describe('dayOpenEmail', () => {
  const config = { ...getConfig(), siteUrl: 'https://adviento.example' };
  const { subject, html } = dayOpenEmail(config, submission);

  it('enlaza la puerta del día', () => {
    expect(html).toContain('https://adviento.example/dia/7');
    expect(subject).toContain('App <b>rara</b>');
  });

  it('escapa los textos del creador', () => {
    expect(html).not.toContain('<b>rara</b>');
    expect(html).toContain('App &lt;b&gt;rara&lt;/b&gt;');
    expect(html).toContain('Ana &quot;Dev&quot;');
  });

  it('invita a publicar en LinkedIn enlazando la puerta y etiquetando al autor', () => {
    expect(html).toContain(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://adviento.example/dia/7')}`,
    );
    expect(html).toContain('Etiquétame');
    expect(html).toContain(site.author.name);
    if (site.author.linkedin) expect(html).toContain(site.author.linkedin);
  });

  it('explica cómo compartir la ficha con una imagen alojada en el sitio', () => {
    expect(html).toContain('src="https://adviento.example/email/compartir-ficha.png"');
    expect(html).toContain('Compartir este día');
  });

  it('en móvil quita el marco y los márgenes del correo', () => {
    expect(html).toContain('@media only screen and (max-width:600px)');
    expect(html).toContain('class="em-body"');
    expect(html).toContain('class="em-card"');
    expect(html).toContain('class="em-box"');
  });
});
