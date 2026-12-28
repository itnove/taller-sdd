# Cómo se trabaja en este repositorio

GymApp es la app de los socios de GymTonic, una cadena de gimnasios ficticia. Este fichero
lo leen las personas y los agentes antes de cambiar nada.

## Comandos

- `npm install` y `npm run dev`: la app en http://localhost:3000.
- `npm run dev -- --today=2026-03-06`: la app como si hoy fuera ese día.
- `npm run check`: tipos y pruebas. Tiene que pasar antes de dar un cambio por hecho.

## Dónde está cada cosa

- `specs/`: qué hace el producto. Una spec por funcionalidad. Si está vigente, manda.
- `tests/spec/`: los ejemplos de cada spec, como datos que se ejecutan como pruebas.
- `src/streak.ts`: las reglas de la racha, sin fechas del sistema ni ficheros.
- `src/freeze.ts`: las reglas de congelar la racha, igual de aisladas.
- `src/gymapp.ts`: lo que un socio puede hacer. `src/page.ts` lo enseña y `src/server.ts` lo sirve.
- `docs/decisiones/`: por qué está hecho así.

## Interruptores

Lo nuevo se integra apagado. En `flags.json`, cambia `freezeStreak` a `true` y recarga la
página: no hace falta reiniciar. Encenderlo para los socios lo decide negocio, no quien
integra el código.

## Palabras del negocio

| En las specs y la pantalla | En el código |
|---|---|
| socio | `member` |
| visita (o check-in) | `visit` |
| racha | `streak` |
| congelación | `freeze` |
| saldo (días que quedan por congelar en un año) | `balance` |
| día (de calendario, en la hora de los gimnasios) | `Day` |

Los textos para personas van en castellano y el código en inglés.

## Reglas de todo el producto

1. No se piden ni se guardan datos de salud ni motivos personales.
2. Cada socio ve y cambia solo lo suyo.
3. Lo que ya ha pasado no se reescribe: las visitas no se borran ni se apuntan con fecha atrasada.
4. Todo se puede usar con el teclado y con lector de pantalla, y ningún texto baja de 18 px.
5. Un rechazo se explica en la pantalla: qué ha pasado y qué se puede hacer.

## Lo que hemos aprendido

- Cambiar `data/demo.json` no se nota hasta que se borra `data/gymapp.json`: los socios de
  ejemplo solo se copian la primera vez.
- Lo que se añada a un socio tiene que poder faltar al leer el fichero, porque ya hay ficheros
  guardados sin ese dato (`src/store.ts`).
- En la pantalla, "te quedan 2 días de 2026" se entiende como lo que le queda al año. El saldo
  dice siempre para qué es: "te quedan 2 días para congelar en 2026".

## Lo que no se toca sin preguntar

- Un ejemplo de `tests/spec/` para que una prueba pase. Si el ejemplo está mal, primero
  cambia la spec, y eso lo decide producto.
- Las dependencias. Son pocas y todas son de desarrollo.
- `data/gymapp.json`: son los datos locales de cada uno y no va al repositorio.

## Cómo se cambia algo

1. Lee la spec. Si no dice qué tiene que pasar, pregunta: no lo decidas tú.
2. Convierte los ejemplos en pruebas antes de escribir el código.
3. Trabaja en un encargo pequeño cada vez y deja `npm run check` en verde.
4. Si el mismo fallo resiste dos arreglos, para y cuenta qué has probado.
5. Al acabar, di qué has decidido y qué dudas te quedan.

Lo que hayas tenido que descubrir y no estuviera escrito se apunta el mismo día: aquí si
vale para todo, en la spec si es de una funcionalidad.
