# Testing

## Cómo se ejecuta

```bash
pnpm test     # Vitest: tests/unit/
pnpm check    # astro check: tipos de TypeScript y componentes
pnpm build    # build para Vercel
```

Todo se prueba contra `localhost`. Con `CALENDAR_FAKE_TODAY=AAAA-MM-DD` en `.env.local` se simula
otro día de diciembre (solo en desarrollo).

---

## Qué cubren los tests

| Archivo | Qué comprueba |
|---------|---------------|
| `calendar.test.ts` | Puerta actual según la fecha de Madrid, estados de las puertas, días que faltan |
| `assign.test.ts` | Siguiente puerta libre (nunca una ya abierta) y elección determinista del respaldo |
| `sign.test.ts` | Firmas HMAC de los enlaces de revisión y comparación en tiempo constante |
| `validate.test.ts` | Validación del formulario, URLs seguras y tipo real de las imágenes por sus bytes |
| `metadata.test.ts` | Lectura de nombre, descripción y og:image; rechazo de IPs internas, puertos y protocolos |
| `turnstile.test.ts` | Siteverify exige éxito, acción y dominio, y falla cerrado |
| `days-api.test.ts` | `/api/days/N`: 403 sin datos antes de su día, vista previa con token, 404 fuera de rango |
| `home.test.ts` | La portada pinta 24 puertas sin nombres de apps, y enlaza a `/comparte` |

---

## Lo que se comprueba a mano

- **Flujo completo de propuesta:** enviar desde `/comparte`, recibir el correo, aprobar desde el
  enlace y ver la app en su puerta con la vista previa. Después, marcar la prueba como `rejected`.
- **Turnstile con un token real:** el envío pasa una vez y repetir el mismo token se rechaza.
- **Diseño:** portada, ficha y formulario a 375 px de ancho sin desplazamiento horizontal.
- **Vista previa al compartir:** LinkedIn Post Inspector con la URL de producción.
