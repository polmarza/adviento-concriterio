# MCPs de Supabase y Resend a nivel de proyecto

**Fecha:** 2026-12-01 12:55
**Tipo:** Configuración
**Requisitos:** ninguno

## Qué se hizo
Se registran en `.mcp.json` los servidores MCP oficiales alojados de Supabase y Resend, con
transporte HTTP y autenticación OAuth.

## Qué se modificó
- `.mcp.json`
- `docs/architecture.md` (sección "MCPs del proyecto")

## Por qué
Para crear el proyecto de Supabase, aplicar la migración y configurar el envío de correos desde el
agente, con cuentas propias del proyecto y sin guardar claves en el repositorio.
