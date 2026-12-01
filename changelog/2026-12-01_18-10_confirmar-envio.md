# Confirmación antes de enviar una propuesta

**Fecha:** 2026-12-01 18:10
**Tipo:** Feature
**Requisitos:** M-05

## Qué se hizo
Al pulsar "Enviar propuesta" (o Enter en cualquier campo) se abre un modal "¿Enviamos tu
propuesta?" con un resumen: app, enlace, autor y email de aviso. "Seguir editando" o Escape lo
cierran sin enviar; solo "Sí, enviar" manda el formulario.

## Qué se modificó
- `src/components/SubmitForm.astro` (diálogo y estilos)
- `src/scripts/calendar.ts` (el envío espera la confirmación)

## Por qué
Dos personas mandaron la propuesta sin querer antes de terminarla.
