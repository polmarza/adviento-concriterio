# Más categorías en el formulario

**Fecha:** 2026-12-01 16:30
**Tipo:** Feature
**Requisitos:** ninguno

## Qué se hizo
La lista de categorías pasa de 6 a 18, en orden alfabético y con "Otra" al final. Nuevas: Comunidad
y redes, Datos y visualización, Diseño, Escritura y contenido, Finanzas, Hogar y vida diaria, IA y
automatización, Marketing y negocio, Música y audio, Portfolio, Salud y bienestar y Viajes.

## Qué se modificó
- `src/lib/validate.ts`

## Por qué
Con seis categorías muchas apps acababan en "Otra". No requiere migración: la columna es texto libre.
