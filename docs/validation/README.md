# Validación de la landing Nidú

Fecha: 27 de diciembre de 2026. Revisión de Tech Lead sobre la implementación delegada a `nidu_frontend`.

## Resultado

La landing supera las validaciones de código, exportación estática, responsive y accesibilidad automatizada descritas abajo. La inspección visual no identificó problemas adicionales que requirieran cambios en la aplicación.

| Ancho CSS | Scroll horizontal | Imágenes | axe: página | axe: estados abiertos | Inspección visual |
| --- | --- | --- | --- | --- | --- |
| 320 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |
| 360 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |
| 390 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |
| 768 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |
| 1024 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |
| 1440 px | No | Cargadas | 0 infracciones | 0 infracciones | Correcta |

Entorno: Windows, Chrome headless 159.0.8154.59, axe-core 4.14.1 y Playwright Core. Pruebas sobre `out/`, servido exclusivamente en `127.0.0.1:4173`. Altura principal de 900 px; prueba adicional de diálogo desplazable a 320 × 568 px. Se utilizó un perfil temporal de Chrome, sin la sesión personal del usuario.

## Comprobaciones

- Seis auditorías de página y 26 de estados abiertos, con reglas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `wcag22aa`. Ninguna infracción detectada.
- Ancho del documento igual al viewport en las seis resoluciones; ningún elemento visible fuera de los límites horizontales.
- Fotografías cargadas correctamente; Manrope local confirmado en el estilo calculado.
- Menú móvil: apertura, cierre con Escape, estado `aria-expanded`, devolución de foco y navegación hacia la sección elegida.
- Diálogos: foco inicial, navegación Tab sin acceso a controles del fondo, Escape, cierre explícito y devolución de foco al disparador.
- Diálogo abierto desde el menú móvil: Escape cierra primero el diálogo y permite cerrar después el menú.
- Créditos: cinco enlaces de fotografías y uno de licencia; desplazamiento y botón de cierre accesible a 320 × 568 px.
- CTA de familias, prestadores, modalidades y Básico: muestran información y se cierran correctamente.
- Premium carece de controles de contratación. No hay formularios ni campos de datos personales, y los almacenamientos local y de sesión permanecen vacíos.
- Enlace «Saltar al contenido» probado con Tab y Enter; un solo `h1` e idioma `es-CO`.
- Sin errores JavaScript, respuestas HTTP fallidas ni solicitudes a orígenes externos durante el recorrido principal.
- Inspección de composición, tipografía, imágenes, tarjetas, precios y espaciado mediante capturas. Se conservaron las referencias de marca aprobadas.

## Validación final de código y arranque

| Comando | Resultado |
| --- | --- |
| `npm.cmd run lint` | Exit 0, sin errores ni advertencias |
| `npm.cmd run typecheck` | Exit 0 |
| `npm.cmd run build` | Exit 0; exportación estática en `out/` |
| `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000` | Arranque correcto; HTTP 200 y contenido de Nidú |

Los mismos scripts se ejecutan con `npm run …` en shells que no bloqueen `npm.ps1`. No se modificaron políticas de PowerShell. La versión instalada de Next.js generó automáticamente `AGENTS.md` al arrancar `dev`; las reglas originales del proyecto siguen en `AGENTS.md.txt`.

Se compararon los 17 archivos del kit con el ZIP original: ninguno cambiado ni ausente. Los nueve archivos copiados a `public/brand/` coinciden byte por byte con los originales. No se añadieron dependencias al proyecto, ni se publicó, hizo commit o push.

## Cambios derivados de la revisión

Antes de la validación final se mejoró el formato de TS/TSX y se corrigió el foco al seleccionar una sección desde el menú móvil: el destino recibe foco sin un desplazamiento adicional.

Al reanudar no había un informe automatizado completo. Los registros permitieron identificar una espera indefinida del script por imágenes lazy aún fuera de pantalla. Se corrigió el recorrido de la prueba para visitar cada imagen, además del selector del botón de menú cuyo nombre cambia de «Menú» a «Cerrar». Estos eran problemas del script de pruebas; no requirieron cambios de producto. Las ejecuciones finales terminaron correctamente.

## Evidencias

- [Informe responsive e interacciones](report.json).
- [Informe axe de estados abiertos y pantalla corta](interactive-report.json).
- Capturas completas: [320](landing-320.png), [360](landing-360.png), [390](landing-390.png), [768](landing-768.png), [1024](landing-1024.png), [1440](landing-1440.png).
- [Menú móvil](menu-360.png), [diálogo a 320 px](dialog-320.png), [créditos a 320 × 568](credits-320x568.png).
- Scripts utilizados: [recorrido principal](verify.cjs) y [auditoría interactiva](interactive.cjs).

Para repetir los scripts se necesita Chrome y `playwright-core`. Se instaló esta herramienta solo en `%TEMP%/nidu-landing-qa`, fuera de las dependencias de la aplicación. Con la exportación servida en el puerto indicado, desde PowerShell:

```powershell
$env:PLAYWRIGHT_MODULE = "$env:TEMP/nidu-landing-qa/node_modules/playwright-core"
node docs/validation/verify.cjs
node docs/validation/interactive.cjs
```

Los scripts actualizan los informes y capturas en esta carpeta. Si la carpeta temporal ya no existe, se necesita volver a preparar esa herramienta de pruebas; esto no afecta `npm run dev`, lint, typecheck ni build.

## Límites

Axe y las pruebas de teclado no constituyen una certificación WCAG. No se hicieron pruebas con lector de pantalla, dispositivos físicos, Firefox o Safari, ni una medición Lighthouse/Core Web Vitals en condiciones reales de red. La comprobación de accesibilidad cubre las reglas automatizables y los recorridos descritos. No hay bloqueos pendientes para ejecutar la landing localmente.
