import { describe, expect, it } from 'vitest';
import { fetchMetadata, isPrivateIp, parseMetadata } from '../../src/lib/metadata';

describe('parseMetadata', () => {
  it('prefiere og:site_name y og:description', () => {
    const html = `<html><head><title>Inicio | Mi App</title>
      <meta property="og:site_name" content="Mi App">
      <meta name="description" content="Descripción normal">
      <meta property="og:description" content="Ordena tus ideas &amp; tareas.">
    </head></html>`;
    expect(parseMetadata(html)).toEqual({ name: 'Mi App', description: 'Ordena tus ideas & tareas.', image: null });
  });

  it('usa el <title> y la meta description si no hay Open Graph', () => {
    const html = `<title>Gacha Message</title><meta content='Mensajes sorpresa' name='description'>`;
    expect(parseMetadata(html)).toEqual({ name: 'Gacha Message', description: 'Mensajes sorpresa', image: null });
  });

  it('acorta títulos largos con separador y recorta al límite', () => {
    const long = 'x '.repeat(200);
    const html = `<title>WigglyPaint – Paint wobbly animated drawings online</title><meta name="description" content="${long}">`;
    const meta = parseMetadata(html);
    expect(meta.name).toBe('WigglyPaint');
    expect(meta.description!.length).toBeLessThanOrEqual(240);
  });

  it('devuelve null si no hay nada', () => {
    expect(parseMetadata('<html></html>')).toEqual({ name: null, description: null, image: null });
  });

  it('resuelve la og:image relativa y descarta esquemas raros', () => {
    expect(parseMetadata('<meta property="og:image" content="/og.png">', 'https://mi.app/es/').image).toBe('https://mi.app/og.png');
    expect(parseMetadata('<meta name="twitter:image" content="https://cdn.app/i.jpg">', 'https://mi.app/').image).toBe('https://cdn.app/i.jpg');
    expect(parseMetadata('<meta property="og:image" content="javascript:alert(1)">', 'https://mi.app/').image).toBeNull();
  });
});

describe('isPrivateIp', () => {
  it('detecta direcciones internas', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1']) {
      expect(isPrivateIp(ip), ip).toBe(true);
    }
  });
  it('acepta direcciones públicas', () => {
    for (const ip of ['76.76.21.21', '8.8.8.8', '2606:4700::1111']) {
      expect(isPrivateIp(ip), ip).toBe(false);
    }
  });
});

describe('fetchMetadata', () => {
  it('se niega a pedir direcciones internas', async () => {
    await expect(fetchMetadata('http://127.0.0.1/')).rejects.toThrow('private');
    await expect(fetchMetadata('http://169.254.169.254/latest/meta-data')).rejects.toThrow('private');
    await expect(fetchMetadata('http://localhost/')).rejects.toThrow('private');
  });
  it('rechaza puertos no estándar y otros protocolos', async () => {
    await expect(fetchMetadata('http://example.com:8080/')).rejects.toThrow('port');
    await expect(fetchMetadata('ftp://example.com/')).rejects.toThrow('protocol');
  });
});
