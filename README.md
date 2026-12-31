# umh3652 · Cirugía en la urgencia y emergencia médicas I

Seis laboratorios interactivos y un simulacro de examen para la asignatura 3652 del Máster Universitario en Medicina de Urgencias-Emergencias (UMH). Un solo fichero (`index.html`) que funciona en el navegador, sin cuenta y sin clave de IA. En español, inglés y portugués.

**Usar la app:** https://campusia-mastermedurgencias.github.io/umh3652/

> **Para aprender, no para atender.** Los casos son ficticios y las reglas, simplificaciones docentes. No sirve para decidir sobre pacientes reales ni debe contener datos de pacientes. Es una iniciativa de innovación docente, no una web oficial del máster.

## Qué hace

Cada laboratorio sigue el mismo ciclo: **predice**, **experimenta**, **explica** y **practica** con retos que genera y corrige el código. Cubren seis de las diez unidades de la guía; las quemaduras, el frío y el traslado ya tienen laboratorio en la asignatura 3649.

| Laboratorio | Simulador | Fuente |
|---|---|---|
| Shock hemorrágico | Volemia de 70 mL/kg, clases I a IV con sus signos e índice de shock | ATLS, 9.ª ed. (2013); Mutschler et al. (2013) |
| Heridas | Profilaxis antitetánica según el tipo de herida, las dosis y los años | ACIP (Liang et al., 2018) |
| Lesiones eléctricas | Ley de Ohm con piel seca o mojada, efectos aproximados de la corriente y criterios de monitorización | Fish y Geddes (2009); Searle et al. (2013) |
| Fracturas abiertas | Gustilo-Anderson (I a IIIC) y cobertura antibiótica | Gustilo y Anderson (1976); Gustilo et al. (1984); Hoff et al. (2011) |
| Cuello | Platisma, signos duros y blandos: quirófano, angio-TC o cura local | Sperry et al. (2013) |
| Tórax | Volet costal y débito del drenaje en el hemotórax | ATLS; Mowery et al. (2011); Simon et al. (2012) |

El **simulacro** sigue las reglas de la guía: preguntas de cuatro opciones con una sola válida, −0,25 por fallo y 0 en blanco. La guía no fija el número de preguntas; la app usa 30. El examen pesa el 60 % de la nota y la evaluación continua (foros y seminarios), el 40 %; hay que hacer las dos partes. No es el examen oficial ni usa sus preguntas.

## Contenido y revisión

La guía de la UMH (curso 2026-27) no publica resultados de aprendizaje. La app usa como tales, copiados literalmente, sus tres objetivos y la competencia 6140. **Temas, casos, retos, pistas y textos son propuestas pendientes de revisión por el profesorado.** El panel del profesorado permite descargar `labs.json`, corregirlo y volver a cargarlo.

## IA y privacidad

La IA es opcional. Con la clave del estudiante se activa un tutor socrático inspirado en Kestin et al. (2025, doi:10.1038/s41598-025-97652-6); el código elimina las frases que revelan la respuesta. Todo se guarda en el navegador. Solo con el tutor sale hacia el proveedor el reto y lo que se escribe, con los datos personales enmascarados y tras un aviso.

## Límites

- Las clases del ATLS son orientativas; la edad y los fármacos cambian la respuesta.
- La tabla antitetánica es la del ACIP; el Ministerio de Sanidad tiene la suya, que puede diferir en las heridas de alto riesgo.
- Los umbrales de corriente son aproximados y la regla de monitorización es una simplificación docente.
- La app no da dosis de antibióticos ni sustituye a la exploración quirúrgica.
- El débito del hemotórax usa el mínimo del criterio del ATLS (dos horas seguidas a 200 mL/h).
- No se ha probado con estudiantes ni con claves de IA reales.

## Desarrollo

```bash
python3 build.py
node tests/nucleo_test.cjs && node tests/retos_test.cjs
python3 tests/smoke_test.py      # necesita Playwright; axe-core opcional
```

## Autoría

- Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Universidad Miguel Hernández de Elche
- Antonio F. Compañ Rosique ([0000-0002-8166-396X](https://orcid.org/0000-0002-8166-396X)), Universidad Miguel Hernández de Elche
- Asunción Candela Gomis ([0000-0002-7493-5218](https://orcid.org/0000-0002-7493-5218)), Universidad Miguel Hernández de Elche
- Luis Jorge Cerezal Garrido (ORCID pendiente), Universidad Miguel Hernández de Elche
- Valentín Núñez Rodríguez (ORCID pendiente), Universidad Miguel Hernández de Elche

## Investigación

La app no produce por sí sola evidencia publicable. Para publicar resultados hacen falta la aprobación del OEP de la UMH, consentimiento informado y, idealmente, un prerregistro en OSF.

## Licencia

MIT. Véase `LICENSE`.
