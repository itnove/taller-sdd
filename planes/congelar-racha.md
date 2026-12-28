# Plan: congelar la racha

> **Spec:** [`specs/congelar-racha.md`](../specs/congelar-racha.md)
> **Riesgo:** medio. Toca la regla de la racha y la pantalla principal; no hay dinero ni
> datos nuevos delicados, y se puede apagar.
> **Sí al plan:** no hace falta con riesgo medio.

En un equipo real este fichero se tira al integrar el último encargo. Aquí se queda para que
se pueda leer.

## Cómo se va a hacer

- Las reglas nuevas van en `src/freeze.ts`, sin fechas del sistema ni ficheros, igual que
  `src/streak.ts`. La racha solo aprende una cosa: qué días están congelados.
- El saldo no se guarda: se calcula contando los días congelados sin visita. Así, devolver un
  día no exige escribir nada. Queda como decisión en `docs/decisiones/0003-saldo-calculado.md`.
- Dos congelaciones no se pisan, así que el primer día identifica a cada una.
- El interruptor es `freezeStreak`, en `flags.json`. Se lee en cada petición, para encender y
  apagar sin reiniciar. Empieza apagado.
- **Qué puede salir mal:** los ficheros de datos que ya existen no tienen congelaciones; hay
  que leerlos como si la lista estuviera vacía.

## Encargos

En todos: **no se toca** la spec, `tests/spec/racha.json` ni nada que el encargo no nombre;
**se demuestra** con la salida de `npm run check`; **se para** si la spec no contesta algo o si
un fallo resiste dos arreglos; y **se entrega** el cambio con tres líneas sobre lo decidido y
las dudas.

### Encargo 1: los ejemplos y el interruptor

- **Qué quiero:** los 18 ejemplos de la spec en `tests/spec/congelar-racha.json`, marcados
  como pendientes, y el interruptor apagado sin que cambie nada en la app.
- **Cómo lo demuestras, además:** la salida enseña 18 ejemplos pendientes.

### Encargo 2: pedir una congelación

- **Qué quiero:** pedir, rechazar con su motivo y calcular el saldo. Ejemplos 5, 6, 8 a 12, 16
  y 17.
- **Cuándo paras, además:** si dos motivos de rechazo coinciden y no sabes cuál enseñar.

### Encargo 3: la racha se mantiene

- **Qué quiero:** que los días congelados ni sumen ni rompan. Ejemplos 1 a 4, 7, 13 y 18.
- **Qué no se toca, además:** el resultado de los ejemplos de la racha.

### Encargo 4: cancelar y terminar antes

- **Qué quiero:** quitar una congelación, entera o desde mañana. Ejemplos 14 y 15. Al acabar
  no queda ninguno pendiente.

### Encargo 5: la pantalla

- **Qué quiero:** los estados del wireframe, con el rechazo explicado, y un socio de ejemplo
  con una congelación en curso.
- **Cómo lo demuestras, además:** una captura en un móvil, y la pantalla sin cambios con el
  interruptor apagado.
