# Congelar la racha

> **Estado:** vigente, detrás del interruptor `freezeStreak`
> **Decide qué se construye:** Nuria, Product Owner de GymApp, 2026-12-28

Sale de la idea [`ideas/congelar-racha.md`](../ideas/congelar-racha.md) y amplía la spec
vigente de la [racha](racha.md).

## 1. Contexto

- **Problema:** un socio constante se va de vacaciones, vuelve con la racha a cero y pierde
  las ganas de seguir.
- **Para quién:** el socio que sabe que va a estar unos días sin venir.
- **Cómo sabremos que funciona:** de cada diez socios que congelan, siete registran una
  visita en los siete días siguientes a que acabe la congelación.
- **Fuera de alcance:** justificantes y aprobaciones, preguntar el motivo, recuperar días ya
  pasados, comprar o regalar días, cambiar las fechas (se quita y se pide otra) y avisos en
  el móvil.

## 2. Wireframes

```text
Sin congelaciones               Pedida, sin empezar             En curso
+--------------------------+    +--------------------------+    +--------------------------+
|            5             |    |            5             |    |            5             |
|      días seguidos       |    |      días seguidos       |    |      días seguidos       |
|                          |    |                          |    | Congelada hasta el 4 de  | (a)
|                          |    |                          |    | agosto. Si vienes, la    |
|                          |    |                          |    | visita cuenta igual.     |
+--------------------------+    +--------------------------+    +--------------------------+
| Congelar la racha        |    | Congelar la racha        |    | Congelar la racha        |
| Te quedan 7 días para    | (b)| Te quedan 3 días para    |    | Te quedan 3 días para    |
| congelar en 2026         |    | congelar en 2026         |    | congelar en 2026         |
|                          |    | Del 1 al 4 de agosto     | (c)| Del 1 al 4 de agosto     |
|                          |    | [ Cancelar ]             | (d)| [ Terminar hoy ]         | (e)
| Primer día  [ fecha ]    | (f)| Primer día  [ fecha ]    |    | Primer día  [ fecha ]    |
| Último día  [ fecha ]    |    | Último día  [ fecha ]    |    | Último día  [ fecha ]    |
| [ Congelar ]             | (g)| [ Congelar ]             |    | [ Congelar ]             |
+--------------------------+    +--------------------------+    +--------------------------+
```

- **(a)** Solo mientras hoy está congelado. En la tira de los siete días, un día congelado
  sin visita lleva un asterisco.
- **(b)** Los días que quedan este año. Si ya hay días pedidos del año que viene, se añade
  otra línea con los de ese año.
- **(c)** Las congelaciones que no han acabado, por orden. Las pasadas no se enseñan.
- **(d)** Quita la congelación entera. **(e)** La corta: hoy es su último día. El último día
  el botón ya no aparece, porque no queda nada que terminar.
- **(f)** Dos fechas, las dos incluidas.
- **(g)** Si se puede, la congelación aparece en la lista. **Si no se puede**, encima de las
  fechas aparece el motivo, con las fechas que había puesto el socio.

## 3. Ejemplos

Salvo que se diga otra cosa, el socio vino del 27 al 31 de julio de 2026 (racha de 5), hoy es
31 de julio y le quedan los 7 días de 2026.

| Ejemplo | Título | Dado | Cuando | Entonces |
|---|---|---|---|---|
| 1 | Vuelve y la racha sigue | congela del 1 al 4 de agosto | registra una visita el 5 | la racha es 6 y le quedan 3 días |
| 2 | Mientras está congelada | congela del 1 al 4 de agosto | mira la app el 3 | la racha es 5 |
| 3 | Al acabar no hay margen | congela del 1 al 4 de agosto y no viene el 5 | mira la app el 6 | "Empieza tu racha hoy" |
| 4 | No arregla una racha rota | vino del 27 al 29 de julio | el 31 congela del 31 al 4 de agosto y mira la app el 1 | "Empieza tu racha hoy" y le quedan 2 días |
| 5 | Gasta los siete días | nada más | congela del 1 al 7 de agosto | se acepta y le quedan 0 días |
| 6 | Pide más de los que le quedan | congeló del 2 al 5 de marzo | pide del 1 al 4 de agosto | "Has pedido 4 días de 2026 y te quedan 3." |
| 7 | Congela desde hoy | vino del 27 al 30 de julio y hoy no | congela del 31 al 2 de agosto y mira la app el 3 | la racha es 4 y le quedan 4 días |
| 8 | Congela hoy habiendo venido | hoy ya ha venido | congela del 31 al 2 de agosto | le quedan 5 días: hoy no gasta |
| 9 | Pide desde ayer | nada más | pide del 30 de julio al 2 de agosto | "Solo puedes congelar desde hoy en adelante." |
| 10 | Las fechas están al revés | nada más | pide del 4 al 1 de agosto | "El último día no puede ser anterior al primero." |
| 11 | Se pisa con otra | tiene congelado del 1 al 4 de agosto | pide del 4 al 6 | "Ya tienes congelado alguno de esos días." |
| 12 | Una detrás de otra | tiene congelado del 1 al 3 de agosto | pide del 4 al 5 | se acepta y le quedan 2 días |
| 13 | Viene un día congelado | tiene congelado del 1 al 4 de agosto | registra una visita el 2 | la racha es 6 y le quedan 4 días |
| 14 | Cancela antes de empezar | tiene congelado del 1 al 4 de agosto | la quita el 31 de julio | no queda ninguna y le quedan 7 días |
| 15 | La termina antes | tiene congelado del 1 al 7 de agosto | la termina el 3 y registra una visita el 4 | la racha es 6 y le quedan 4 días |
| 16 | Vacaciones de fin de año | vino del 25 al 29 de diciembre | el 29 congela del 30 al 3 de enero | le quedan 5 días de 2026 y 4 de 2027 |
| 17 | Fin de año sin días bastantes | ya ha gastado 6 días de 2026 | el 29 de diciembre pide del 30 al 3 de enero | "Has pedido 2 días de 2026 y te queda 1." y no se gasta nada |
| 18 | Con el interruptor apagado | tiene congelado del 1 al 4 de agosto | mira la app el 3 | "Empieza tu racha hoy", como antes de esta novedad |

## 4. Reglas

1. **Siete días por año natural.** Cada día congelado gasta uno del año al que pertenece. Si
   falta saldo en alguno de los años, se rechaza todo. (Ejemplos 5, 6, 16 y 17)
2. **Solo desde hoy en adelante**, y con las fechas en orden. (Ejemplos 7, 9 y 10)
3. **Dos congelaciones no se pisan.** Pueden ir seguidas. (Ejemplos 11 y 12)
4. **Un día congelado sin visita ni suma ni rompe.** No recupera una racha que ya estaba
   rota, ni da margen al acabar. (Ejemplos 1, 2, 3 y 4)
5. **Si el socio viene un día congelado, la visita cuenta y ese día vuelve al saldo.** Vale
   también para hoy, si ya había venido al congelar. (Ejemplos 8 y 13)
6. **Se puede dar marcha atrás.** Si no ha empezado, se cancela entera. Si ya ha empezado,
   hoy pasa a ser su último día y los siguientes vuelven al saldo. Una que empieza hoy ya ha
   empezado. Lo que ya ha pasado no se cambia. (Ejemplos 14 y 15)
7. **La novedad se puede apagar.** Apagada, la app se comporta como si no existiera, sin
   borrar las congelaciones guardadas. (Ejemplo 18)

## 5. Criterios

1. El saldo de cada año DEBE estar siempre entre 0 y 7 días.
2. CUANDO el socio pide una congelación que cumple las reglas, la app DEBE guardarla y
   enseñar el saldo nuevo, sin pedir motivo ni aprobación.
3. SI la petición no cumple alguna regla, ENTONCES la app DEBE explicar el motivo y NO DEBE
   cambiar nada.
4. MIENTRAS un día está congelado y sin visita, la app DEBE mantener la racha que había.
5. CUANDO el socio registra una visita un día congelado, la app DEBE sumar 1 a la racha y
   devolver ese día al saldo.
6. CUANDO el socio quita una congelación, la app DEBE devolver al saldo los días que aún no
   han empezado.
7. MIENTRAS el interruptor esté apagado, la app DEBE funcionar como dice la spec de la racha.

## Preguntas y supuestos

Todas las contestó Nuria, y casi todas antes de aprobar la spec.

| Pregunta | Respuesta |
|---|---|
| ¿Cuántos días? | Siete por año natural, juntos o repartidos: cubren una semana de vacaciones y no una racha eterna |
| ¿Se puede congelar ayer? | No. Quien se olvida pierde la racha; si no, faltar no tendría consecuencias |
| ¿Sube o se queda quieta? | Quieta: sumar sin venir falsearía el número |
| ¿Y si viene un día congelado? | Venir siempre suma, y no se le cobra el día |
| ¿Se puede cambiar de idea? | Sí, también a mitad, por los días que quedan |
| ¿Varias a la vez? | Varias sí, pisándose no |
| ¿Justificante o aprobación? | No. Con siete días al año el abuso posible es pequeño, y no queremos guardar motivos |
| ¿Y si cruza el fin de año? | Cada día gasta del año al que pertenece |
| ¿Se guardan los días que sobran? | No. El 1 de enero vuelve a haber siete |
| Si falla más de una regla, ¿qué se dice? (salió al construir) | Solo el primer motivo, en este orden: fechas al revés, día pasado, se pisa, faltan días |

**Damos por hecho:** se puede congelar aunque la racha esté a 0 y con meses de antelación,
porque la racha puede ser otra cuando llegue la fecha.
