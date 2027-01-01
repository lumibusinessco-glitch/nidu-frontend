# Nidú · Landing y demostración de prestadores

Frontend de Nidú con la landing aprobada y el recorrido de demostración para prestadores: onboarding, panel administrativo único y edición independiente de perfiles. Implementado con Next.js App Router, React, TypeScript strict y Tailwind CSS.

El CTA **Ofrecer mis servicios** abre `/registro/prestador`. El panel está en `/negocio` y los editores en `/negocio/perfiles/domicilio`, `/negocio/perfiles/hogar` y `/negocio/perfiles/guarderia`. Son rutas de demostración, sin autenticación, cuentas reales ni cobros. Usa datos de ejemplo: los borradores se mantienen únicamente en memoria y se pierden al recargar o abandonar la demostración. No se guardan contraseñas ni datos en almacenamiento del navegador.

Las [decisiones actuales](docs/decisiones-prestadores.md) reemplazan las reglas incompatibles del kit para estos entregables. Consulta la [validación de prestadores](docs/validation/provider/README.md) para resultados y límites. El informe de la primera landing que figura más abajo se conserva como antecedente.

La [revisión integral de UX](docs/revision-ux.md) documenta los textos comerciales, controles ocultos, regla obligatoria en AGENTS.md y validaciones del 29 de diciembre. Las limitaciones se mantienen en la documentación; no se presentan como avisos técnicos en la interfaz.

El [paso de identificación](docs/onboarding-identificacion.md) distingue persona natural y jurídica, con validaciones por tipo y documentos privados separados de los perfiles.

Los [perfiles públicos](docs/perfiles-publicos.md) tienen páginas independientes del panel para las tres modalidades, vista previa compartida y un recorrido de visibilidad limitado a la sesión. La documentación distingue este recorrido de la publicación real y contiene el TODO para retirar el estado temporal.

## Ejecutar localmente

Desde la raíz del repositorio, con Node.js y npm instalados:

```sh
npm ci
npm run dev
```

Abrir http://localhost:3000. Si las dependencias ya están instaladas, basta con `npm run dev`. En Windows PowerShell, si la política del equipo bloquea `npm.ps1`, usar `npm.cmd` en los mismos comandos; no es necesario cambiar la política de ejecución.

## Validaciones y exportación

```sh
npm run lint
npm run typecheck
npm run build
```

`build` genera `out/` mediante `output: "export"`. No requiere servidor Next.js en producción. No se usa `next start`, porque no sirve una exportación estática. Para inspeccionar localmente la salida con Node.js:

```sh
node docs/validation/provider/serve-export.cjs
```

El servidor de revisión abre `http://127.0.0.1:4174` y resuelve las rutas exportadas a archivos `.html`. Es una herramienta local de QA, no un backend de la aplicación. Esta entrega no publica la aplicación ni configura infraestructura.

Usa `npm run build`: su hook `postbuild` corrige los nombres de segmentos de navegación que Next 16.5.3 genera con separadores Windows. Conserva el contenido original y no modifica dependencias. El [informe final](docs/validation/provider/final-report.json) registra lint, typecheck y build correctos, 17 rutas verificadas y 155 auditorías automatizadas sin infracciones detectadas.

## Estructura y decisiones

- `src/app`: composición de la página, layout, metadatos, icono original y tokens globales.
- `src/features/landing/content/landing.ts`: copy y créditos; consume modalidades y precios de los modelos compartidos.
- `src/features/landing/components`: secciones pequeñas de la landing, logo, llamadas a la acción y navegación.
- `src/features/onboarding`: wizard y estado de demostración en memoria compartido por el layout `(demo)`.
- `src/features/provider-dashboard`: navegación, inicio, perfiles y estados vacíos del panel.
- `src/features/care-profiles`: modalidades, datos, requisitos, editor y vista previa por perfil.
- `src/features/membership`: catálogo único de precios, desglose y elegibilidad de publicación.
- `src/components/ui/info-dialog.tsx`: diálogo nativo reutilizable, con foco inicial, contención de teclado del navegador, Escape y devolución de foco.
- `public/brand`: cinco fotografías WebP, símbolo original, Manrope regular/bold y licencia OFL. Recursos copiados del kit sin modificarlo.

Las rutas y el contenido estático se componen con Server Components; wizard, panel y editor usan límites cliente para la interacción y el estado temporal. No se añadió ninguna dependencia. Los tokens de Tailwind conservan los colores de marca y el verde accesible de la referencia; Manrope se carga localmente mediante `next/font/local`.

Las imágenes usan `next/image` con dimensiones reservadas, portada precargada y carga diferida bajo el primer viewport. `images.unoptimized` permite usar los WebP originales ya optimizados sin depender de un servidor de transformación. SEO: título, descripción, idioma `es-CO`, Open Graph y Twitter; no se inventan dominio, URL canónica ni metadatos de negocio.

La implementación reproduce la revisión visual final del kit: hero crema de dos columnas, tarjetas pastel, sección de pasos crema, fotografía con acento coral, comparación de planes y cierre lima. La navegación colapsa antes de que sus enlaces pierdan espacio. No hay `overflow-x: hidden` global.

## Alcance y estado del producto

Los precios mensuales de Básico son $49.000, $69.000 y $89.000 COP para uno, dos y tres perfiles. Premium cuesta $99.000, $129.000 y $159.000 COP respectivamente, se presenta como Próximamente y no se puede contratar. Cada modalidad admite un solo perfil. Configurar es gratis; hoy se paga $0. Publicar requiere membresía activa, verificaciones y requisitos completos. No se cobra por sede ni comisión por reserva.

Las acciones para familias llevan a la sección informativa de modalidades; las búsquedas y los diálogos de funciones no disponibles están ocultos. Prestadores y Básico abren el onboarding. Los formularios permiten editar borradores temporales, sin persistirlos ni enviarlos. El tercer paso revisa los datos ingresados: no se muestra una creación de cuenta ni una verificación simulada. No hay backend, pasarela, reservas operativas ni llamadas a una API. El kit se conserva como referencia visual.

## Marca y créditos

El kit `nidu-front-kit-codex/` permanece intacto. Se preservan el símbolo de casita con corazón, Manrope y la paleta aprobada. La licencia tipográfica se conserva en `public/brand/manrope-OFL.txt`.

Los créditos originales y enlaces de Pexels están disponibles en el footer y en el catálogo. Las fotografías son ilustrativas; no representan clientes ni prestadores de Nidú. No se generaron imágenes con IA.

## Antecedente: verificación de la primera landing

Validación inicial de implementación realizada el 27 de diciembre de 2026:

- `npm.cmd run lint`: correcto, sin errores ni advertencias.
- `npm.cmd run typecheck`: correcto.
- `npm.cmd run build`: correcto; rutas `/`, `/_not-found` y `/icon.svg` estáticas, con salida en `out/`.
- Recursos locales y tokens de marca presentes en la exportación.

La revisión final de Tech Lead terminó: 320, 360, 390, 768, 1024 y 1440 px sin desbordamiento horizontal, imágenes cargadas y capturas inspeccionadas. Las 32 auditorías axe de página, menú y diálogos no detectaron infracciones. Pasaron las pruebas de teclado, cierre y devolución de foco, navegación móvil y ausencia de formularios/almacenamiento. También se verificó el arranque de `npm run dev` y la respuesta HTTP 200.

El [informe de validación](docs/validation/README.md) contiene metodología, resultados, capturas, scripts y limitaciones. El objetivo es WCAG 2.2 AA; no se afirma certificación. No se probaron lectores de pantalla, otros motores de navegador ni dispositivos físicos.
