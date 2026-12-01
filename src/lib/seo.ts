// Datos estructurados (schema.org) para Google y otros buscadores.
import { site } from '../site.config';
import { DOORS } from './calendar';
import type { DayApp } from './types';

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: '¿Qué es el calendario de adviento de Con Criterio?',
    a: 'Un calendario de adviento con 24 apps hechas por la comunidad. Del 1 al 24 de diciembre de 2026 se abre una puerta al día y, detrás, hay una app con su descripción, una captura y quién la ha hecho.',
  },
  {
    q: '¿Cuándo se abre cada puerta?',
    a: 'Cada puerta se abre a las 00:00 (hora de Madrid) de su día de diciembre. Las puertas anteriores siguen abiertas, así que puedes ponerte al día cuando quieras.',
  },
  {
    q: '¿Cómo comparto mi app?',
    a: 'Desde la página Comparte tu app: pega el enlace, revisa el nombre, la descripción y la imagen que rellenamos a partir de tu web, y añade quién la ha hecho. Revisamos cada propuesta a mano y, si encaja, ocupa la siguiente puerta libre. Te escribimos el día que se abre.',
  },
  {
    q: '¿Qué apps pueden participar?',
    a: 'Cualquier app, web o herramienta que hayas construido tú, con o sin ayuda de la inteligencia artificial, que se pueda abrir desde un enlace y probar en pocos minutos.',
  },
  {
    q: '¿Cuesta algo?',
    a: 'No. Abrir las puertas y proponer tu app es gratis.',
  },
  {
    q: '¿Puedo montar mi propio calendario?',
    a: 'Sí. El código es abierto: clona el repositorio, cambia las apps de ejemplo por las tuyas y despliégalo. Funciona sin base de datos y, si quieres recibir propuestas, se conecta a Supabase y Resend.',
  },
  {
    q: '¿Qué es Con Criterio?',
    a: `${site.newsletter.pitch} La escribe ${site.author.name}.`,
  },
];

const publisher = () => ({
  '@type': 'Person',
  name: site.author.name,
  url: site.newsletter.url,
  ...(site.author.linkedin ? { sameAs: [site.author.linkedin] } : {}),
});

export function websiteLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Adviento Con Criterio',
    url: `${siteUrl}/`,
    inLanguage: 'es-ES',
    description: 'Comparte y descubre apps hechas por gente como tú: una puerta al día del 1 al 24 de diciembre.',
    publisher: publisher(),
  };
}

/** Lista de puertas ya abiertas (solo enlaces: nada de puertas futuras). */
export function doorsLd(siteUrl: string, current: number) {
  const open = Math.min(current, DOORS);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Puertas abiertas del calendario de adviento',
    numberOfItems: open,
    itemListElement: Array.from({ length: open }, (_, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${siteUrl}/dia/${i + 1}`,
      name: `Puerta ${i + 1}`,
    })),
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** La app de una puerta abierta. */
export function appLd(app: DayApp, pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: app.name,
    url: app.url,
    description: app.description,
    applicationCategory: app.category ?? 'WebApplication',
    operatingSystem: 'Web',
    ...(app.screenshot ? { image: app.screenshot } : {}),
    author: {
      '@type': 'Person',
      name: app.author.name,
      ...(app.author.links.length ? { sameAs: app.author.links.map((l) => l.url) } : {}),
    },
    mainEntityOfPage: pageUrl,
  };
}
