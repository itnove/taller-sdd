# Comprobación: congelar la racha

> **Spec:** [`specs/congelar-racha.md`](../specs/congelar-racha.md)
> **Riesgo:** medio. Antes de integrar, una persona del equipo lee el cambio.
> **Decide qué entra:** quien lo integra, que tiene que saber explicarlo sin el agente delante.

## 1. La máquina

`npm run check`, 2026-12-28: tipos sin errores y 54 pruebas en verde, ninguna pendiente. Cada
ejemplo de la spec es una prueba con su mismo número. Para ver solo estas:
`npm test -- -t "congelar-racha"`.

| Ejemplo | Título | Lo que da la app | Resultado |
|---|---|---|---|
| 1 | Vuelve y la racha sigue | Racha 6, saldo 3 | Cumple |
| 2 | Mientras está congelada | Racha 5 | Cumple |
| 3 | Al acabar no hay margen | Racha 0, "Empieza tu racha hoy" | Cumple |
| 4 | No arregla una racha rota | Racha 0, saldo 2 | Cumple |
| 5 | Gasta los siete días | Aceptada, saldo 0 | Cumple |
| 6 | Pide más de los que le quedan | "Has pedido 4 días de 2026 y te quedan 3." | Cumple |
| 7 | Congela desde hoy | Racha 4, saldo 4 | Cumple |
| 8 | Congela hoy habiendo venido | Racha 5, saldo 5 | Cumple |
| 9 | Pide desde ayer | "Solo puedes congelar desde hoy en adelante." | Cumple |
| 10 | Las fechas están al revés | "El último día no puede ser anterior al primero." | Cumple |
| 11 | Se pisa con otra | "Ya tienes congelado alguno de esos días." | Cumple |
| 12 | Una detrás de otra | Aceptada, saldo 2 | Cumple |
| 13 | Viene un día congelado | Racha 6, saldo 4 | Cumple |
| 14 | Cancela antes de empezar | Ninguna congelación, saldo 7 | Cumple |
| 15 | La termina antes | Racha 6, saldo 4 | Cumple |
| 16 | Vacaciones de fin de año | Saldo 5 en 2026 y 4 en 2027 | Cumple |
| 17 | Fin de año sin días bastantes | "Has pedido 2 días de 2026 y te queda 1.", saldos sin cambios | Cumple |
| 18 | Con el interruptor apagado | Racha 0, "Empieza tu racha hoy" | Cumple |

Los nueve ejemplos de la spec de la racha siguen en verde y no se ha cambiado ninguno.

## 2. La revisión

Se compara el cambio con la spec, sin fiarse de lo que cuenta quien lo construyó.

| Qué se ha mirado | Dónde se comprueba | Resultado |
|---|---|---|
| El saldo se queda entre 0 y 7 (criterio 1) | Ejemplos 5, 6 y 14 | Cumple |
| Un rechazo se explica y no cambia nada (criterio 3) | Ejemplos 6, 9, 10, 11 y 17, `tests/server.test.ts` | Cumple |
| Apagado, la pantalla es la de antes (criterio 7) | Ejemplo 18, `tests/server.test.ts` | Cumple |
| No se pide ni se guarda el motivo | Formulario y `src/store.ts` | Cumple |
| Los datos guardados antes del cambio se leen | `tests/store.test.ts` | Cumple |

**Casos que no estaban en la spec**, para intentar romperlo:

| Caso | Qué pasa |
|---|---|
| Terminar el mismo día en que empieza | Hoy sigue congelado y gastado; vuelven los demás días (`tests/gymapp.test.ts`) |
| Del 28 de febrero al 5 de marzo de un año bisiesto | Gasta siete días, contando el 29 |
| La misma petición cinco veces a la vez | Se guarda una y las otras cuatro se rechazan por pisarse |
| Último día en el año 9999 | Se rechaza al momento por falta de días (`tests/freeze.test.ts`) |
| Un 30 de febrero enviado a mano | "Elige el primer día y el último." |

## 3. La pantalla

En un navegador, con ancho de móvil (390 px): registrar una visita, congelar, pedir otra que se
pisa, cancelar y terminar una en curso. Ningún texto baja de 18 px y nada se sale por los lados.

## 4. Qué ha faltado en la spec

- **El orden de los motivos** cuando una petición incumple varias reglas. Salió en el encargo 2
  y está contestado en la spec.
- No ha aparecido ningún ejemplo que el código no cumpla.

## 5. Antes de encenderlo

El cambio se integra apagado. Encenderlo lo decide negocio, y le conviene saber que **apagarlo
otra vez deja a 0 la racha de quien la tenga congelada**. Las congelaciones no se borran: al
volver a encenderlo, la racha reaparece.
