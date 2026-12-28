# Taller de SDD: congelar la racha

Un repositorio pequeño para practicar el desarrollo guiado por especificaciones (SDD) de
principio a fin, con una IA al lado. Lo hacemos en [ITNOVE](https://itnove.com).

**El caso.** GymApp es la app de los socios de GymTonic, una cadena de gimnasios ficticia.
Ya enseña la racha: cuántos días seguidos ha venido cada socio. Nuria, la Product Owner,
quiere que se pueda **congelar** durante unas vacaciones. Tiene la idea y muchas dudas.
Tu trabajo es llevarla de esa nota a algo que funciona.

## Empezar

### Ruta de producto (sin instalar nada)

1. Lee la idea de Nuria: [`ideas/congelar-racha.md`](ideas/congelar-racha.md).
2. Lee cómo es una spec terminada: [`specs/racha.md`](specs/racha.md).
3. Abre tu chat de IA y sigue los pasos 2 y 3 de [`prompts.md`](prompts.md).
4. Compara tu spec con la nuestra, en la rama `solucion`.

### Ruta técnica

Necesitas Node 20.19 o posterior y el agente de código que prefieras.

```sh
git clone https://github.com/itnove/taller-sdd.git
cd taller-sdd
npm install
npm run dev      # http://localhost:3000
npm run check    # tipos y pruebas
```

Lee [`AGENTS.md`](AGENTS.md), crea tu rama y recorre los cinco pasos con
[`prompts.md`](prompts.md).

- Para viajar en el tiempo: `npm run dev -- --today=2026-08-01`.
- Para volver a los datos del principio, borra `data/gymapp.json` y arranca otra vez. Las
  visitas de ejemplo se calculan con la fecha del primer arranque.

### En esta rama

Estás en `solucion`, con la congelación ya construida y **apagada**. Para verla, cambia
`freezeStreak` a `true` en `flags.json` y recarga la página. Carla, una de las socias de
ejemplo, tiene la racha congelada hoy. Si ya habías arrancado la app en `main`, borra antes
`data/gymapp.json`.

## Los pasos y dónde está cada uno resuelto

La rama [`solucion`](https://github.com/itnove/taller-sdd/commits/solucion) tiene un commit
por paso. Mírala después de intentarlo: nuestras respuestas no son las únicas buenas.

| Paso | Qué queda escrito | Fichero en la rama `solucion` |
|---|---|---|
| 1. Explorar | Una ficha, solo si hay duda | No hizo falta |
| 2. Aclarar | Preguntas contestadas, reglas y ejemplos | [`specs/congelar-racha.md`](https://github.com/itnove/taller-sdd/blob/solucion/specs/congelar-racha.md) |
| 3. Especificar | La spec, con el sí de producto | [`specs/congelar-racha.md`](https://github.com/itnove/taller-sdd/blob/solucion/specs/congelar-racha.md) |
| 4. Construir | Plan, encargos, pruebas y código | [`planes/congelar-racha.md`](https://github.com/itnove/taller-sdd/blob/solucion/planes/congelar-racha.md), [`tests/spec/`](https://github.com/itnove/taller-sdd/tree/solucion/tests/spec) y [`src/`](https://github.com/itnove/taller-sdd/tree/solucion/src) |
| 5. Comprobar | Cada ejemplo con su resultado | [`comprobaciones/congelar-racha.md`](https://github.com/itnove/taller-sdd/blob/solucion/comprobaciones/congelar-racha.md) |

## Licencia

Copyright (c) 2026 ITNOVE. El código tiene licencia MIT. Los textos (los ficheros `.md`)
tienen licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es): puedes
usarlos y adaptarlos citando a ITNOVE. El detalle está en [`LICENSE`](LICENSE).

GymTonic, GymApp y las personas que aparecen son inventadas.
