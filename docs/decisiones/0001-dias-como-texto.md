# 1. Los días se guardan como texto, no como instantes

**Fecha:** 2026-12-28. **Estado:** en vigor.

**Situación.** La racha se cuenta en días de calendario en la hora de los gimnasios. Guardar
el instante de cada visita obliga a convertirlo cada vez que se cuenta, y basta con olvidarlo
una vez para que una visita de las 00:05 acabe en el día anterior.

**Decisión.** El instante se convierte en día una sola vez, al registrar la visita
(`dayAt`, en `src/day.ts`). Desde ahí todo trabaja con textos `AAAA-MM-DD`, que se comparan
y se ordenan sin convertir nada.

**Consecuencias.** Las reglas se prueban con fechas legibles. No sabemos la hora de cada
visita; si algún día hace falta, habrá que guardarla aparte. Si se abre un gimnasio en otra
zona horaria, `dayAt` tendrá que recibir la de ese gimnasio.
