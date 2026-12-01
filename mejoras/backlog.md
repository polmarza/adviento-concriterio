# Backlog de mejoras

Ideas que no entran ahora pero que no queremos perder. No es un compromiso.

## Formato de entrada

```
### [MEJORA-XX] Título de la idea
**Área:** Frontend / Backend / UX / Infraestructura / Negocio
**Prioridad estimada:** Alta / Media / Baja
**Origen:** De dónde salió la idea

Descripción breve de la mejora y por qué aportaría valor.
```

---

### [MEJORA-01] Límite de peticiones en el formulario y en "Comprobar"
**Área:** Backend
**Prioridad estimada:** Media
**Origen:** Revisión de seguridad del 1 de diciembre

`/api/submit` y `/api/metadata` no limitan peticiones por IP. Turnstile frena el spam del
formulario, pero "Comprobar" no lo usa. Un contador por IP (Vercel KV o una tabla en Supabase)
cerraría el hueco.

### [MEJORA-02] Archivo después del 24 de diciembre
**Área:** Frontend
**Prioridad estimada:** Baja
**Origen:** PRD (C-02)

Con todas las puertas abiertas, convertir la portada en un recopilatorio con las 24 apps visibles.

### [MEJORA-03] Puertas vistas por el visitante
**Área:** Frontend
**Prioridad estimada:** Baja
**Origen:** PRD (C-01)

Marcar en el navegador qué puertas ha abierto ya cada visitante.
