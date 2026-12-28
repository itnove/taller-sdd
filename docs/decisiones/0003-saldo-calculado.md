# 3. El saldo de días congelados se calcula, no se guarda

**Fecha:** 2026-12-28. **Estado:** en vigor.

**Situación.** El saldo cambia cuando se pide una congelación, cuando se quita, cuando el
socio viene un día congelado y cuando empieza otro año. Guardarlo obliga a actualizarlo en los
cuatro casos, y un olvido deja a un socio con días de más o de menos.

**Decisión.** Se guardan solo las congelaciones (primer y último día) y las visitas. El saldo
de un año es siete menos los días de ese año congelados y sin visita.

**Consecuencias.** Devolver un día no exige escribir nada, y el saldo no puede contradecir a
las visitas. Si un día se cambia el límite de siete, cambiará también para los años pasados;
entonces habrá que decidir desde qué año se aplica.
