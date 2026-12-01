# Limpieza de la plantilla y README con capturas

**Fecha:** 2026-12-01 16:10
**Tipo:** Documentación
**Requisitos:** ninguno

## Qué se hizo
- Fuera los restos de la plantilla: `.template/`, la skill `init-proyecto` y los documentos que no
  aplican (`business.md`, `roadmap.md`, `user-flows.md`).
- `AGENTS.md` con la descripción, el stack, la estructura, las convenciones y lo que no se debe hacer
  en este proyecto; `docs/data-model.md` y `docs/testing.md` rellenos; backlog con las mejoras
  pendientes reales.
- README con capturas (portada, ficha, móvil y formulario), crédito a Marta Cano y pasos para montar
  un calendario propio.
- Las etiquetas de las puertas ya no se parten en dos líneas en pantallas de 1040–1280 px.
- Barra de desarrollo de Astro desactivada.
- Descripción, web y temas del repositorio en GitHub.

## Qué se modificó
- `README.md`, `AGENTS.md`, `docs/data-model.md`, `docs/testing.md`, `docs/features/README.md`,
  `docs/screenshots/` (nuevo), `mejoras/backlog.md`, `changelog/README.md`
- `.claude/skills/changelog/SKILL.md`, `.claude/skills/diagnostico/SKILL.md`
- `src/components/Calendar.astro`, `astro.config.mjs`

## Por qué
El repositorio es público y tiene que hablar del calendario, no de la plantilla de la que salió.
