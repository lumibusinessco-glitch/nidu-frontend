# Revisión integral de experiencia de usuario

Fecha: 29 de diciembre de 2026. Alcance: landing, seis pasos del onboarding, panel administrativo, tres editores y vistas previas. Esta revisión reemplaza las indicaciones anteriores que exigían mensajes de demostración o verificación ilustrativa en pantalla. El kit original no se modifica.

## Decisiones aplicadas

- La interfaz usa mensajes comerciales, útiles y contextuales. Se retiraron avisos de prototipo, datos de ejemplo precargados o recomendados, referencias a servidores, memoria, autenticación e integraciones futuras, tanto del contenido como del título del panel.
- Landing: se retiraron diálogos de funciones no disponibles y accesos a búsquedas inexistentes. «Conocer tipos de cuidado» lleva a la sección de modalidades; «Ofrecer mis servicios» y Básico conservan el acceso al onboarding. La sección de tres pasos ofrece orientación para elegir el cuidado. Se ocultaron prestaciones de Básico que todavía no tienen operación, sin cambiar precios ni reglas comerciales. Los créditos fotográficos siguen accesibles.
- Onboarding: mantiene seis pasos. El tercero revisa los datos ingresados y permite volver para corregirlos. Se eliminaron el código 123456, los botones de cuenta/verificación y su estado de comprobación. Revisar datos no verifica identidad ni crea una cuenta. «Ver resumen» y «Ir a mi panel» describen la navegación sin afirmar un registro exitoso.
- Panel: se conservan las nueve secciones con estados vacíos naturales, sin estadísticas, clientes, reservas ni opiniones ficticias. Se ocultaron los filtros sin datos; Agenda ofrece elegir perfiles cuando está vacía. Sin perfiles seleccionados, el inicio muestra «Por elegir», evitando presentar una membresía Básico de cero perfiles a $0. «Revisar mis datos» abre el paso correspondiente con los valores actuales.
- Editores: se mantienen servicios, tarifas, fotografías, disponibilidad individual, requisitos y vista previa. Se retiraron explicaciones técnicas y se conservaron instrucciones útiles, formatos y límites de fotografías, validaciones, «Borrador», membresía sin activar y verificación pendiente. Publicar sigue deshabilitado, incluso con configuración al 100%.
- Premium sigue visible como «Próximamente», sin contratación. Se conservan las siete combinaciones no vacías, el máximo de tres perfiles únicos y todos los precios aprobados. No se cobra por sede ni comisión por reservas.
- La regla editorial es obligatoria para desarrollos futuros en `AGENTS.md`, preservando los bloques administrados por Next.js.

## Arquitectura y límites técnicos

No se añadieron backend, endpoints, autenticación, base de datos, almacenamiento persistente, correos, pagos, publicación ni motor de reservas. El contexto tipado conserva borradores únicamente durante la navegación; recargar, cerrar o abandonar el grupo de rutas reinicia el estado. Las imágenes se previsualizan con URL de objeto, sin subidas. La interfaz no afirma guardado persistente ni muestra confirmaciones de operaciones inexistentes.

El paso de revisión no ofrece verificación; correo e identidad siguen pendientes. Una integración real debe proporcionar cuenta, verificación, persistencia y membresía antes de habilitar operaciones. La agenda consolidada y la prevención de conflictos siguen pendientes de esa integración. Se conservan los nombres internos del grupo `(demo)` y del contexto para evitar una refactorización ajena a esta revisión.

Next.js App Router, TypeScript strict, arquitectura por features y exportación estática permanecen intactos. El único ajuste de CSS permite partir valores largos en los datos de contacto; no modifica colores, tipografía ni composición. Se conservaron logo, Manrope, fotografías, precios y modelos de elegibilidad. No hubo despliegue, push, infraestructura ni dependencias nuevas.

## Validación final

| Comprobación | Resultado |
| --- | --- |
| `npm.cmd run lint` | Código 0 |
| `npm.cmd run typecheck` | Código 0 |
| `npm.cmd run build` | Código 0; exportación estática y postbuild |
| `business.cjs` | Siete combinaciones, deduplicación, seis precios, desgloses y elegibilidad correctos |
| `onboarding.cjs` | 36 auditorías; seis pasos, revisión sin verificación, retroceso, validaciones, datos independientes, precios y resumen |
| `landing-keyboard.cjs` | Seis auditorías; CTA informativo, CTA de prestadores, Premium, teclado y foco |
| `dashboard.cjs` | 59 auditorías; nueve secciones, menú móvil, estados vacíos, edición de datos desde Configuración y conservación del estado |
| `editor.cjs` | 36 auditorías y recorridos completos de las tres modalidades; servicios, fotografías, calendario, vista previa y publicación bloqueada |
| `export.cjs` | 17 rutas HTTP 200, una auditoría adicional y recorrido integrado sin errores HTTP/JavaScript |
| `ux.cjs` | Tres auditorías adicionales: créditos, revisión y configuración con textos largos a 320 px; sin datos precargados ni confirmaciones ficticias |

Total: **141 auditorías axe/geometría** sin infracciones ni desbordamientos detectados. Las vistas principales se comprobaron a 320, 360, 390, 768, 1024 y 1440 px. El helper también comprueba ausencia de mensajes de desarrollo y confirmaciones falsas en el contenido renderizado. Se inspeccionaron capturas de landing, revisión, panel, editor, vista previa y textos largos. Se verificó la carga de las fotografías de landing en la salida exportada.

Los primeros intentos detectaron dos problemas en los tests: la búsqueda del código antiguo coincidía con parte del teléfono de QA y una auditoría de navegación comenzaba antes de recibir el título. Se ajustaron los límites de palabra y se espera a que exista el título antes de auditar, sin deshabilitar ninguna regla de axe. Las ejecuciones posteriores pasaron. **No quedan pruebas fallidas ni incidencias conocidas dentro de este alcance.** El antiguo fallo de foco del editor también pasó en la suite completa actual.

La cobertura usa Chrome headless. No equivale a certificación WCAG ni incluye lectores de pantalla, dispositivos físicos, Firefox o Safari. Los datos que aparecen en las capturas son introducidos exclusivamente por los scripts de QA y no forman parte del estado inicial del producto.

## Archivos

Producto: `src/features/landing/content/landing.ts`, componentes `audience-action.tsx`, `hero.tsx`, `services.tsx`; `src/features/onboarding/{steps,onboarding-wizard,demo-state}.tsx`; `src/features/provider-dashboard/{dashboard-layout,dashboard-pages,profile-cards}.tsx`; `src/features/care-profiles/{profile-editor,profile-preview,photos-editor,availability-editor}.tsx`; `src/app/(demo)/negocio/layout.tsx` y `src/app/(demo)/demo.css`.

Regla y documentación: `AGENTS.md`, `README.md`, `docs/decisiones-prestadores.md`, este documento y `docs/validation/provider/README.md`. Pruebas adaptadas, nueva `ux.cjs`, informes y capturas en `docs/validation/provider/`. El resultado agregado actualizado está en `docs/validation/provider/final-report.json`.

Reproducción local: `npm.cmd run dev` y las suites indicadas en la tabla con `node docs/validation/provider/<nombre>.cjs`. Para exportación: `npm.cmd run build`, `node docs/validation/provider/serve-export.cjs` y `NIDU_QA_URL=http://127.0.0.1:4174` antes de ejecutar `export.cjs` y `ux.cjs`.
