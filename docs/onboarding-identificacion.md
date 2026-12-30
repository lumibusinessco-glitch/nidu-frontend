# Identificación del prestador en el onboarding

Fecha: 29 de diciembre de 2026. Alcance: paso 2, revisión del paso 3, resumen de Configuración y contratos de tipos. Sustituye la clasificación «Persona independiente / Empresa» por «Persona natural / Persona jurídica». No modifica modalidades, perfiles, membresías, precios, publicación ni diseño de marca.

## Formularios

| Tipo | Datos obligatorios |
| --- | --- |
| Persona natural | Nombres, apellidos, tipo y número de documento; correo, celular, departamento y municipio |
| Persona jurídica | Razón social, NIT y dígito de verificación; nombres, apellidos, tipo y número de documento del representante legal; correo, celular, departamento y municipio |

La selección del tipo aparece antes de los campos. Solo se renderiza y valida la variante elegida. Cambiar de tipo conserva correo, celular, departamento y municipio, pero descarta los datos específicos de identificación anteriores. Volver al paso anterior sin cambiar de tipo conserva lo ingresado. No se rellenan automáticamente nombres públicos ni ciudades de los perfiles con estos datos.

`personal-information.ts` centraliza la unión discriminada `PersonalInfo`, sus variantes `NaturalPerson` y `LegalPerson`, `ProviderType`, datos de identidad, catálogo de tipos de documento, valores iniciales, cambio de tipo y validación. La información privada pertenece a `state.personal`, separada de `CareProfile` y de los contratos de perfiles públicos. El contrato comercial futuro reutiliza `ProviderType`.

## Validaciones

- Campos obligatorios y rechazo de texto vacío o compuesto solo por espacios.
- Nombres y apellidos: hasta 80 caracteres, letras Unicode y puntuación habitual de nombres; admite tildes, apóstrofes y guiones.
- Razón social: hasta 160 caracteres, con al menos una letra o cifra.
- Tipos de documento: cédula de ciudadanía, cédula de extranjería, tarjeta de identidad, pasaporte y permiso por protección temporal. Se exige una opción válida del catálogo.
- Documentos numéricos: de 1 a 15 cifras, con al menos una distinta de cero, sin separadores. Pasaporte: de 3 a 20 letras o cifras. Son límites de captura del frontend, no una certificación de existencia ni una validación oficial de cada documento. Se conserva el texto y sus ceros iniciales.
- NIT: nueve cifras, sin puntos, espacios ni guion; se rechaza un valor formado solo por ceros. El dígito de verificación es una cifra independiente. Se comprueba su coherencia aritmética con el NIT ingresado.
- Correo: formato básico y máximo de 254 caracteres. Celular: entre 7 y 15 cifras, admitiendo el indicativo y separadores habituales. No se comprueba titularidad ni posibilidad de entrega.
- Departamento y municipio: texto obligatorio de hasta 80 caracteres, con letras y puntuación habitual. No se ha añadido un catálogo geográfico ni una consulta externa; esta entrega no comprueba la relación administrativa entre ambos.

El cálculo del DV usa los pesos para nueve cifras y la regla de resto módulo 11 descritos en el [anexo 3 de la Orden Administrativa 4 de 1989 de la DIAN](https://normograma.dian.gov.co/dian/compilacion/docs/orden_administrativa_dian_0004_1989.htm). Se implementa exclusivamente la comprobación aritmética; no se consulta el RUT ni se determina la vigencia de inscripciones. La propia publicación no incluye análisis de vigencia. No se reutilizó ningún identificador de las fuentes como dato de prueba.

Los errores se muestran junto al campo y se asocian mediante `aria-describedby` y `aria-invalid`. El envío incompleto lleva el foco al primer campo inválido. Corregir un campo limpia su error; cambiar NIT limpia también el error dependiente del DV. El paso conserva sus mensajes comerciales y nunca anuncia identidad, correo o cuenta verificados.

## Privacidad e integración pendiente

Documentos y NIT no se incorporan a los perfiles, sus tarjetas ni sus vistas previas. En la revisión del paso 3 se muestran enmascarados, dejando como máximo las últimas cuatro posiciones; se corrigen regresando al formulario. Configuración muestra nombre o razón social y contacto, sin incluir documentos o NIT.

Los valores completos solo permanecen en el contexto React durante la navegación. No se escriben en localStorage, sessionStorage, IndexedDB, cookies ni archivos; no se colocan en URLs, logs o peticiones. No se envían a servicios externos ni a un backend. Al recargar, cerrar o abandonar el grupo de rutas se reinicia el estado. El formulario no crea cuentas, no guarda credenciales, no concede verificación y no cambia la elegibilidad para publicar.

Antes de transmitir esta información deberá integrarse un backend seguro con autenticación, autorización, validación en servidor y tratamiento privado de los datos. Estas condiciones no se simulan ni se presentan como operaciones completadas. El almacenamiento solo en memoria y las demás limitaciones se explican en documentación, no mediante avisos técnicos en la interfaz.

## Verificación

- `personal-model.cjs`: 89 comprobaciones exitosas de ambas variantes, obligatoriedad, formatos, límites, Unicode, tipos de documento, tres casos aritméticos de DV (restos 0, 1 y otro), cambio de tipo, ceros iniciales, enmascaramiento y valores iniciales independientes.
- `onboarding.cjs`: recorrido completo actualizado con identificación natural; 36 auditorías en seis pasos y seis resoluciones. Ejecutado también sobre la exportación final.
- `personal.cjs`: 14 auditorías para errores y formulario/revisión jurídica; campos dinámicos, errores y foco, cambio de tipo, retroceso, datos enmascarados y aislamiento de datos privados en las tres vistas previas. Sobre la exportación final se verificó ausencia de envíos de datos y persistencia en localStorage, sessionStorage e IndexedDB.
- `dashboard.cjs`: 59 auditorías y recorrido de revisión de datos desde Configuración correctos.
- `ux.cjs`: tres auditorías, incluidos textos largos y ausencia de confirmaciones ficticias, correctas.
- `export.cjs`: 17 rutas HTTP 200, una auditoría adicional y navegación integrada sin errores HTTP/JavaScript.
- `npm.cmd run lint`, `npm.cmd run typecheck` y `npm.cmd run build`: código 0. Se conserva la exportación estática y el postbuild de compatibilidad de Windows.

Resoluciones: 320, 360, 390, 768, 1024 y 1440 px. Capturas inspeccionadas de formulario jurídico y revisión a 320 y 1440 px. La única corrección de CSS alinea los campos de este formulario cuando tienen ayudas de distinta longitud. No se modificaron tipografía, logo, colores ni fotografías.

Los primeros intentos de navegador detectaron un falso positivo en el filtro editorial del test: «Temporal» en el nombre oficial del permiso coincidía con la regla para avisos técnicos. Se acotó la regla a mensajes de datos o borradores temporales. Las ejecuciones posteriores pasaron sin omitir controles de accesibilidad. No quedan fallos conocidos pendientes de esta entrega.

Las pruebas usan exclusivamente fixtures sintéticos declarados en `personal-fixtures.cjs`, sin consultar registros de personas o empresas. Los valores de QA no están precargados en la aplicación. La cobertura automatizada usa Chrome y axe; no certifica WCAG ni sustituye pruebas en lectores de pantalla, dispositivos físicos u otros motores.

## Archivos y reproducción

Nuevos: `src/features/onboarding/personal-information.ts`, `personal-step.tsx`, `docs/validation/provider/personal-fixtures.cjs`, `personal-model.cjs`, `personal.cjs` y este documento.

Actualizados: estado, wizard y revisión de onboarding; `src/components/ui/form-field.tsx`; resumen de Configuración; contrato comercial; CSS limitado a `.personal-fields`; fixtures y pruebas de onboarding/UX; documentación e informes.

```powershell
npm.cmd run dev
node docs/validation/provider/personal-model.cjs
node docs/validation/provider/onboarding.cjs
node docs/validation/provider/personal.cjs
node docs/validation/provider/dashboard.cjs
node docs/validation/provider/ux.cjs
```

Para comprobar la salida estática, ejecutar `npm.cmd run build`, servir `out/` con `node docs/validation/provider/serve-export.cjs` y configurar `$env:NIDU_QA_URL = 'http://127.0.0.1:4174'` antes de ejecutar `personal.cjs`, `onboarding.cjs` y `export.cjs`.
