# Validación de prestadores

## Identificación de prestadores · estado vigente

La [validación por tipo de prestador](../../onboarding-identificacion.md) añade formularios natural/jurídico y protección de documentos/NIT. `personal-model.cjs` pasa 89 comprobaciones y `personal.cjs` pasa 14 auditorías con verificación de privacidad sobre la exportación. Onboarding (36), panel (59), UX (3), exportación (1 y 17 rutas), lint, typecheck y build también pasaron. Total agregado: 155 auditorías, incluidas 42 de landing y edición conservadas de la revisión anterior, sin repetir esas suites completas. Los límites y fixtures sintéticos están documentados en el informe enlazado.

## Antecedente: actualización UX · 29 de diciembre de 2026

La [revisión integral](../../revision-ux.md), anterior al ajuste de identificación de prestadores, registró 141 auditorías, siete combinaciones, 17 rutas, lint, typecheck y build correctos. El paso de cuenta ilustrativa se sustituyó por revisión de datos sin verificación; se retiraron avisos técnicos, filtros vacíos y acciones no disponibles. `ux.cjs` comprueba créditos, textos largos y ausencia de operaciones ficticias. Los informes JSON y capturas se actualizaron. `editor-report.json` pasa la suite completa, incluido el foco desde Agenda. La evidencia de esta revisión se conserva; los resultados vigentes figuran en la sección anterior.

Las secciones siguientes conservan los antecedentes de implementación y sus fallos resueltos; las referencias al antiguo código de correo o a un informe del editor fallido son históricas, no describen el comportamiento actual.

Esta carpeta contiene las pruebas de los entregables 2–4. Trabajo iniciado el 27 y retomado el 28 de diciembre de 2026. Los resultados se completan al finalizar cada etapa; un archivo de prueba por sí solo no acredita que haya pasado.

## Entregable 2: onboarding verificado

`onboarding-report.json`: `passed: true`; 36 auditorías axe y geometría (seis pasos × seis resoluciones) sin infracciones ni overflow. Pasaron selección de las siete combinaciones, precio dinámico, validaciones, retroceso, conservación de datos, invalidación de la demostración al cambiar correo, edición independiente, configuración aplazable, membresías y bienvenida. No se detectaron errores JavaScript, envíos de datos ni almacenamiento local/de sesión. Inspección visual de tarjetas, campos y membresías a 320 y 1440 px. Lint y typecheck pasaron durante esta etapa.

La primera ejecución terminó con exit 1 porque `getByRole('alert')` también encontraba `__next-route-announcer__` de Next.js; se acotó el selector a la alerta del formulario. La siguiente detectó que el texto de ayuda del celular estaba dentro del label: se corrigió el componente compartido con etiqueta explícita, ID y `aria-describedby`. La ejecución completa posterior pasó. Estos fallos y correcciones no implican cambios a marca o reglas de negocio.

`business-report.json`: pasaron las siete combinaciones, ambos planes, desgloses, límites de cantidad, deduplicación, aislamiento y elegibilidad para las tres modalidades. Se añadieron casos de servicios habilitados inválidos y tarifas negativas, no numéricas, infinitas o fraccionarias; bloquean publicación.

Archivos de producto: `src/app/(demo)/layout.tsx`, `demo.css`, `registro/prestador/page.tsx`, `src/features/onboarding/*`, `src/features/care-profiles/model.ts`, `essential-fields.tsx`, `src/features/membership/*`, `src/components/ui/form-field.tsx` y componentes/catálogo de landing afectados por CTA, logo reutilizable y precios. Las validaciones de panel, editores y build final se detallan más adelante en este informe.

`landing-keyboard-report.json`: landing actual sin infracciones/overflow en las seis resoluciones y CTA móvil/escritorio conectado al registro. Premium sin controles de contratación y precios desde correctos. Teclado: salto a `main#registro`, selección con Espacio, foco visible y avance con Enter al título del siguiente paso. Se corrigió el destino del enlace de salto con `tabIndex={-1}`; la comprobación específica de teclado pasó después, conservando las auditorías exitosas de landing. Inspección visual comparada con capturas de la landing aprobada.

## Ejecutar

Aplicación: `npm run dev`. Reglas de negocio: `node docs/validation/provider/business.cjs`.

Pruebas de navegador con Chrome y Playwright Core. El entorno actual dispone de Playwright en `%TEMP%/nidu-landing-qa/node_modules/playwright-core` y axe-core en `node_modules/axe-core`. Son herramientas de QA ya disponibles, no nuevas dependencias de producción. Si se usa otra instalación, configurar `PLAYWRIGHT_MODULE` con su ruta. `NIDU_QA_URL` permite elegir el servidor (por defecto `http://127.0.0.1:3000`).

Para revisar la exportación: `npm run build`, después `node docs/validation/provider/serve-export.cjs` y abrir `http://127.0.0.1:4174`. El servidor sirve únicamente los archivos exportados, incluidas las rutas `.html`.

## Matriz de aceptación

| Área | Comprobación |
| --- | --- |
| Negocio | Las siete combinaciones no vacías, sin duplicados, los seis precios y suma del desglose |
| Registro | CTA desde landing; seis pasos; validaciones; retroceso; estado conservado |
| Cuenta | Demostración explícita del código de seis dígitos, sin contraseñas, correos reales ni cuentas creadas |
| Perfiles iniciales | Datos independientes por modalidad; posibilidad de completar después |
| Membresía | Básico según cantidad; Premium no contratable; $0 hoy; sin activar |
| Panel | Entrada directa vacía; navegación; perfiles elegidos; pendientes; datos comerciales vacíos |
| Editor | Tres rutas estáticas; presentación, servicios/tarifas, cobertura/instalaciones, disponibilidad y publicación |
| Interacción | Añadir, deshabilitar y eliminar servicios; fotografías locales; aislamiento de perfiles; vista previa privada |
| Publicación | Bloqueada por membresía, verificación y requisitos; simulación de correo no concede elegibilidad |
| Privacidad | Sin envíos de formularios, contraseñas ni almacenamiento local/de sesión; recarga reinicia estado |
| Responsive | 320, 360, 390, 768, 1024 y 1440 px; overflow, inspección visual y controles accesibles |
| Accesibilidad | Axe WCAG 2.2 AA automatizable, nombres de campos, teclado, foco y menú móvil |
| Código | Lint, TypeScript strict, build estático y arranque local |

## Límites

Las pruebas con Chrome y axe no equivalen a certificación WCAG. No cubren lectores de pantalla, dispositivos físicos ni todos los motores de navegador. El prototipo no valida identidad real, envía correos, autentica, cobra, guarda datos en servidores, publica ni resuelve conflictos de reservas. Los borradores y fotos son temporales.

## Entregable 3: panel verificado

`dashboard-report.json`: `passed: true`, 59 auditorías axe/geometría sin infracciones ni desbordamiento. Las nueve rutas, el menú móvil (apertura, Escape, foco y cierre al navegar), los perfiles recibidos desde el registro, los estados vacíos, la membresía, la incorporación sin duplicados y el reinicio al recargar pasaron.

Causa exacta de los dos fallos iniciales del script: el locator «Menú del panel» dejaba de coincidir cuando el botón cambiaba a «Cerrar menú»; después, `getByRole('navigation')` excluía el menú oculto tras navegar en móvil. Se corrigieron exclusivamente esos selectores, usando `aria-controls` y el ID estable de la navegación para comprobar su enlace activo incluso cuando está cerrada. No fue necesario alterar el comportamiento del menú.

Archivos: `src/features/provider-dashboard/*` y las nueve páginas/layout de `src/app/(demo)/negocio`. Las fotos de las tarjetas son ilustrativas, con créditos accesibles. Los datos comerciales permanecen vacíos.

## Entregable 4: edición y vista previa verificadas

Se añadieron los editores y vistas previas estáticas de domicilio, hogar y guardería, reutilizando el estado, campos, catálogo y reglas existentes. Cada editor permite presentación, especies, experiencia, ciudad, fotografías locales, servicios y tarifas, cobertura/instalaciones, capacidad/condiciones, disponibilidad semanal, fechas bloqueadas y revisión de publicación. Las fotos se liberan al eliminarlas o desmontar el contexto; no se suben.

`editor-report.json` conserva 36 auditorías sin infracciones/overflow: editor y vista previa de cada modalidad a 320, 360, 390, 768, 1024 y 1440 px. Pasaron los tres recorridos de edición independiente, añadir/editar/habilitar/deshabilitar/eliminar servicios, imágenes locales y rechazo de archivos no admitidos, días/horarios/fechas, eliminación de fotos, avance de configuración, vista previa y publicación deshabilitada incluso al 100%.

Ese informe conserva el fallo final de foco en el enlace desde Agenda. El enlace desplazaba correctamente pero dejaba el foco en body. Se añadió foco explícito a la sección de destino tras la navegación. La prueba específica `editor-navigation.cjs` pasó después y verifica también el reinicio al recargar. No se repitieron las 36 auditorías ya correctas por este ajuste de foco. El script completo también se actualizó para esperar a que finalice la navegación.

Archivos principales: `src/features/care-profiles/profile-editor.tsx`, `profile-preview.tsx`, `services-editor.tsx`, `photos-editor.tsx`, `availability-editor.tsx`, `contracts.ts`; ampliaciones puntuales de `model.ts`, `onboarding/demo-state.tsx` y `(demo)/demo.css`; seis páginas estáticas bajo `negocio/perfiles/{domicilio,hogar,guarderia}`.

## Exportación estática y compatibilidad Windows

El build de Next.js terminó correctamente, pero el recorrido sobre `out/` detectó 404 al solicitar segmentos RSC de navegación. En Next 16.5.3 instalado, `dist/export/index.js` obtiene rutas con `path.relative` (separador Windows) y `convertSegmentPathToStaticExportFilename` solo reemplaza separadores POSIX. Se verificó en disco la discrepancia entre subcarpetas generadas y nombres con puntos solicitados por el navegador.

`scripts/normalize-static-export.cjs`, ejecutado automáticamente mediante `postbuild`, copia alias planos de esos archivos sin alterar su contenido, eliminar originales ni modificar `node_modules`. Es idempotente y no hace cambios en exportaciones con nombres correctos. Su prueba `export-normalization.cjs` pasa conservación de bytes, repetición y rechazo de conflictos. No es un backend ni una regla de servidor.

`export-report.json`: `passed: true`. Las 17 rutas de aplicación responden HTTP 200 directamente. La navegación cliente conserva el borrador entre onboarding, panel, editor y preview; la publicación sigue bloqueada, el foco desde Agenda funciona y la recarga borra el estado. Sin errores HTTP/JavaScript, envíos de datos ni almacenamiento del navegador. Incluye una auditoría axe adicional de la vista previa exportada. Se comprobó también que las alertas del wizard desaparecen al corregir la selección.

Usar **`npm run build`** para incluir el paso de compatibilidad; invocar `next build` directamente omite el hook de npm.

## Estado final y reproducibilidad

Revalidación del 28 de diciembre de 2026, 22:26 (Colombia): se conservaron las correcciones existentes sin cambios adicionales en la aplicación. `dashboard.cjs` volvió a pasar sus 59 auditorías. Lint, typecheck y build terminaron con código 0 mediante `npm.cmd`; PowerShell había bloqueado el lanzador `npm.ps1` antes de ejecutar los comandos. No se modificó la política del sistema. `export.cjs` pasó nuevamente sobre el build recién generado: 17 rutas, recorrido onboarding → panel → editor → vista previa, estado compartido, foco, restricciones de publicación y ausencia de errores HTTP/JavaScript. Se reutilizaron las demás pruebas exitosas, sin sumar auditorías repetidas al total de 138.

- Lint y TypeScript strict: exit 0.
- Build: exportación estática; las rutas no requieren backend.
- 138 auditorías axe/geometría documentadas, sin infracciones detectadas.
- Los 17 archivos del kit y los nueve recursos de marca coinciden con sus originales.
- Sin dependencias nuevas, publicación, commit, push ni contratación de infraestructura.
- Los fallos históricos se describen arriba; el resultado combinado y sus resoluciones están en `final-report.json`. El fallo histórico de foco en `editor-report.json` se conserva por trazabilidad y está resuelto por `editor-navigation-report.json` y la prueba de exportación.

Comandos de pruebas, con la aplicación local en marcha:

```powershell
node docs/validation/provider/business.cjs
node docs/validation/provider/onboarding.cjs
node docs/validation/provider/landing-keyboard.cjs
node docs/validation/provider/dashboard.cjs
node docs/validation/provider/editor.cjs
node docs/validation/provider/editor-navigation.cjs
node docs/validation/provider/export-normalization.cjs
```

Para probar la salida exportada, ejecutar el servidor local indicado al inicio y después:

```powershell
$env:NIDU_QA_URL = "http://127.0.0.1:4174"
node docs/validation/provider/export.cjs
```

Los informes contienen datos de ejemplo. Chrome headless fue el motor utilizado; las capturas de editor, panel, landing y preview se inspeccionaron visualmente. No hay incidencias funcionales conocidas pendientes dentro del alcance de demostración. Continúan fuera de alcance la autenticación, verificación real, backend, base de datos, persistencia, pagos, publicación real y motor de reservas/conflictos. Tampoco se afirma certificación WCAG ni pruebas en lectores de pantalla, dispositivos físicos, Firefox o Safari.
