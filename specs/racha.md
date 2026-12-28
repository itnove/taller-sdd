# Racha de asistencia

> **Estado:** vigente
> **Decide qué se construye:** Nuria, Product Owner de GymApp

## 1. Contexto

- **Problema:** muchos socios de GymTonic dejan de venir sin darse cuenta de que han
  perdido el hábito.
- **Para quién:** cualquier socio, al abrir GymApp antes o después de entrenar.
- **Cómo sabremos que funciona:** la retención mensual sube un 3 %.
- **Fuera de alcance:** avisos en el móvil, clasificación entre socios, apuntar visitas
  de días pasados y días de margen. Congelar la racha tiene su propia spec,
  [`congelar-racha.md`](congelar-racha.md).

## 2. Wireframes

```text
Con racha                      Sin racha                      Ya ha venido hoy
+------------------------+     +------------------------+     +------------------------+
| Hola, Marta            |     | Hola, Omar             |     | Hola, Marta            |
| Hoy es viernes, 6 ...  |     | Hoy es viernes, 6 ...  |     | Hoy es viernes, 6 ...  |
|                        |     |                        |     |                        |
|           4            | (a) |  Empieza tu racha hoy  | (b) |           5            |
|     días seguidos      |     |                        |     |     días seguidos      |
|  S  D  L  M  X  J  V   | (c) |  S  D  L  M  X  J  V   |     |  S  D  L  M  X  J  V   |
|  ·  ·  ✓  ✓  ✓  ✓  ?   |     |  ·  ·  ·  ·  ·  ·  ?   |     |  ·  ·  ✓  ✓  ✓  ✓  ✓   |
|  [ Registrar visita ]  | (d) |  [ Registrar visita ]  |     | Visita de hoy          | (e)
|                        |     |                        |     | registrada             |
+------------------------+     +------------------------+     +------------------------+
```

- **(a)** Los días de racha. Un entero de 1 en adelante, sin máximo. No se puede tocar.
- **(b)** Sin racha no se enseña un cero, sino la invitación a empezar.
- **(c)** Los últimos siete días, con hoy al final: vino, no vino u hoy sin visita.
- **(d)** Registra la visita de hoy y actualiza la racha.
- **(e)** Sustituye al botón cuando ya hay una visita hoy.

## 3. Ejemplos

| Ejemplo | Título | Dado un socio que | Cuando | Entonces |
|---|---|---|---|---|
| 1 | Un día más | vino del 2 al 5 de marzo | registra una visita el día 6 | "5 días seguidos" |
| 2 | Hoy todavía no ha venido | vino del 2 al 5 de marzo | mira la app el día 6 | "4 días seguidos" |
| 3 | Faltó ayer | vino del 2 al 4 de marzo | mira la app el día 6 | "Empieza tu racha hoy" |
| 4 | Vuelve después de faltar | vino del 2 al 4 de marzo | registra una visita el día 6 | "1 día seguido" |
| 5 | Nunca ha venido | no tiene visitas | mira la app | "Empieza tu racha hoy" |
| 6 | Dos visitas el mismo día | vino del 2 al 5 de marzo | registra dos el día 6, a las 8:00 y a las 19:30 | la racha es 5, no 6 |
| 7 | Antes y después de medianoche | no tiene visitas | registra una a las 23:55 del día 5 y otra a las 00:05 del día 6 | la racha es 2 |
| 8 | Llega a la semana | vino del 2 al 7 de marzo | registra una visita el día 8 | la racha es 7 y aparece la felicitación |
| 9 | Una racha muy larga | viene a diario desde el 1 de enero de 2025 | registra una visita el 6 de marzo de 2026 | "430 días seguidos", sin felicitación |

Las pruebas están en [`tests/spec/racha.json`](../tests/spec/racha.json).

## 4. Reglas

1. **La racha son los días seguidos con visita**, contando hacia atrás desde hoy. Cuenta
   la visita registrada en la app. (Ejemplos 1 y 9)
2. **Un día es un día de calendario**, de medianoche a medianoche en la hora de los
   gimnasios, no un plazo de 24 horas. (Ejemplo 7)
3. **Un día cuenta una sola vez**, aunque haya varias visitas. (Ejemplo 6)
4. **El día de hoy no rompe la racha** hasta que se acaba. (Ejemplo 2)
5. **Faltar un día la rompe:** vuelve a 0, y a 1 con la siguiente visita. Los días congelados
   son la excepción. (Ejemplos 3 y 4)
6. **Sin racha se invita a empezar**, sea porque se rompió o porque nunca hubo. (Ejemplos
   3 y 5)
7. **Se felicita una vez, el día que se llega a siete.** (Ejemplos 8 y 9)

## 5. Criterios

1. La racha DEBE ser un número entero que nunca baja de 0.
2. CUANDO el socio registra su primera visita del día, la app DEBE sumar 1 a la racha.
3. SI el socio ya tiene una visita hoy, ENTONCES la app NO DEBE volver a sumar.
4. CUANDO acaba un día sin visita y sin congelar, la app DEBE dejar la racha en 0.
5. MIENTRAS la racha sea 0, la app DEBE mostrar "Empieza tu racha hoy" en vez del número.
6. CUANDO la racha llega a 7, la app DEBE felicitar al socio durante ese día.

## Preguntas y supuestos

No queda ninguna pregunta abierta.

**Damos por hecho:** todos los gimnasios están en la hora peninsular española; cada socio
ve solo su racha.
