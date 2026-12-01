// Textos y enlaces de marca. Si clonas el repo para tu propio calendario, cambia esto.

export const site = {
  /** Banner de la newsletter (canal de captación). */
  newsletter: {
    name: 'Con Criterio',
    domain: 'concriterio.blog',
    url: 'https://www.concriterio.blog',
    subscribeUrl: 'https://www.concriterio.blog/subscribe?utm_source=adviento&utm_medium=web&utm_campaign=adviento-2026',
    pitch:
      'Una newsletter sobre construir productos digitales con inteligencia artificial. No sobre la IA en abstracto, sino sobre el proceso real de crear algo que funcione, escale y tenga sentido.',
  },
  author: {
    name: 'Pol Marzà',
    /** Déjalo vacío si no quieres mostrarlo. */
    linkedin: 'https://www.linkedin.com/in/polmarza/',
    /** Enlaces del pie (déjalos vacíos para ocultarlos). */
    web: 'https://polmarza.com',
    github: 'https://github.com/polmarza',
    /** Foto del bloque de la newsletter (en public/). Déjala vacía para no mostrarla. */
    photo: '/img/pol-marza.jpg',
  },
  /** Crédito a la idea original. */
  inspiration: {
    title: 'Product Design Advent',
    url: 'https://martalu-ui.github.io/designer-advent-calendar/',
    author: 'Marta Cano',
    authorUrl: 'https://www.linkedin.com/in/marta-cano-product/',
  },
} as const;
