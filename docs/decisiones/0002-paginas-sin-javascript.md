# 2. La página se hace en el servidor, sin JavaScript en el navegador

**Fecha:** 2026-12-28. **Estado:** en vigor.

**Situación.** Este repositorio sirve para practicar un método, no una librería de
interfaces. Cada herramienta de más es algo que explicar, instalar y mantener.

**Decisión.** El servidor (`node:http`) devuelve HTML y las acciones son formularios. Los
datos viven en un fichero JSON que se crea solo a partir de `data/demo.json`.

**Consecuencias.** No hay compilación ni base de datos, y lo que ve el socio se puede probar
pidiendo la página. El fichero aguanta un solo proceso a la vez, suficiente para una
práctica e insuficiente para producción.

No hay inicio de sesión. La lista de socios de ejemplo, al pie de la página, permite ver la
app como cada uno de ellos.
