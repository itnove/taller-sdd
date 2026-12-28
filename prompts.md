# Prompts de la práctica

Uno por paso. Sirven en cualquier chat de IA y con cualquier agente de código.

- **Si usas un chat**, pega debajo del prompt el contenido de los ficheros que se piden.
- **Si usas un agente** en tu copia del repositorio, los lee él: basta con el prompt.

Cámbialos a tu gusto. Lo importante no es la redacción, sino qué ficheros ve la IA, qué
se le pide y dónde tiene que parar.

## 1. Explorar

Solo si dudas de que merezca la pena. En esta práctica puedes saltártelo.

> **Ficheros:** `ideas/congelar-racha.md`

```text
Lee esta idea. Todavía no quiero diseñarla: quiero saber si merece la pena.

Dime cuál es la duda que, si saliera mal, tiraría la idea abajo. Propón la forma más
barata de salir de esa duda en dos días como mucho, sin escribir código que se vaya a
quedar. Termina con una ficha de cuatro líneas: duda, plazo, qué nos haría seguir y un
hueco para lo que aprendamos.
```

## 2. Aclarar

> **Ficheros:** `ideas/congelar-racha.md`, `specs/racha.md`, `AGENTS.md`

```text
Eres parte del equipo de GymApp. Yo soy quien decide sobre el producto.

Lee la idea, la spec vigente de la racha y las reglas del producto. No escribas todavía
ninguna spec ni nada de código. Ayúdame a aclarar la idea así:

1. Hazme las preguntas de una en una, empezando por la que más cambie lo que se construye.
2. En cada pregunta dame dos o tres respuestas posibles y qué consecuencia tiene cada una,
   con un ejemplo de fechas concretas.
3. Busca también lo que la idea no pregunta: qué pasa con lo que ya existe, los límites,
   los cambios de año y las cosas que ocurren el mismo día.
4. Si algo ya está decidido en los ficheros, no lo preguntes: dime dónde lo pone.

Cuando no queden dudas importantes, ordénalo todo en una lista de reglas, los ejemplos de
cada regla y las preguntas sin contestar, con quién debería contestarlas.
```

El orden de reglas, ejemplos y preguntas viene de *Example Mapping*, de Matt Wynne (2015).

## 3. Especificar

> **Ficheros:** `specs/_plantilla.md`, `specs/racha.md` y lo que salió del paso 2

```text
Con lo que hemos aclarado, escribe la spec de congelar la racha siguiendo la plantilla.

- Usa solo lo que hemos decidido. Si te falta algo, ponlo en "Preguntas y supuestos".
- Cada regla tiene que señalar al menos un ejemplo.
- Los ejemplos llevan fechas y números concretos, y cubren también lo que se rechaza.
- Nada de ficheros, funciones ni tecnología: eso va en el plan.
```

Y en una conversación nueva, para buscarle los huecos antes de dar el sí:

```text
Vas a construir lo que dice esta spec y no puedes preguntarme nada. Dime en qué puntos
tendrías que inventarte algo. Para cada uno, escribe dos lecturas posibles que den un
resultado distinto con las mismas fechas. No propongas mejoras ni cosas nuevas.
```

## 4. Construir

Primero el plan.

> **Ficheros:** `AGENTS.md`, `specs/congelar-racha.md`, `planes/_plantilla.md` y el código

```text
Lee la spec aprobada y el código. Escribe el plan siguiendo la plantilla, sin tocar nada
todavía. Reparte el trabajo en encargos pequeños: cada uno deja las pruebas en verde y se
puede integrar solo. El primero convierte los ejemplos de la spec en pruebas. Lo nuevo va
detrás de un interruptor apagado. Si la spec no dice algo que necesitas, dímelo antes de
seguir.
```

Después, un encargo por conversación.

```text
Haz el encargo <número> de planes/congelar-racha.md y solo ese.

Qué quiero: <resultado, y qué ejemplos de la spec tienen que pasar>.
Qué no se toca: los ejemplos de tests/spec y todo lo que el encargo no nombra.
Cómo lo demuestras: enséñame la salida de npm run check.
Cuándo paras: si la spec no lo dice, o si un fallo resiste dos arreglos.
Qué me dejas: el cambio y tres líneas con lo que has decidido y lo que dudas.
```

## 5. Comprobar

En una conversación nueva, sin nada de lo que se habló al construir.

> **Ficheros:** `specs/congelar-racha.md`, `AGENTS.md` y las diferencias del cambio

```text
No has escrito este cambio y no conoces a quien lo hizo. Compáralo con la spec.

1. Ejecuta las comprobaciones y enséñame la salida. Si no puedes ejecutarlas, dilo.
2. Haz una tabla con todos los ejemplos: qué prueba lo cubre y con qué resultado.
3. Busca lo que hace el código y la spec no pide, y lo que pide la spec y no se ve.
4. Intenta romperlo con dos casos que no estén en la spec.

Para cada problema, dime si faltaba un ejemplo en la spec o si el ejemplo estaba y el
código no lo cumple. No arregles nada. La decisión de integrarlo es mía.
```
