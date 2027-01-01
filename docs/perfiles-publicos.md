# Perfiles públicos y publicación de sesión

Fecha: 30 de diciembre de 2026. Esta entrega amplía los perfiles existentes sin implementar backend, autenticación, pagos ni reservas. No modifica el kit, la landing, los precios ni las reglas de membresía.

## Alcance comercial y estados

La publicación real sigue condicionada a `canPublish`: membresía activa, verificación y completitud del perfil. El estado de la cuenta continúa sin activar y sin verificar. No hay controles que concedan estos requisitos.

Por solicitud expresa se incorpora un recorrido independiente de publicación de sesión: «Mostrar en esta sesión», «Visible en esta sesión», «Ver perfil público» y «Despublicar de esta sesión». El botón «Publicar perfil» mantiene el bloqueo comercial real. La distinción evita presentar una publicación temporal como accesible a otras personas.

La publicación de sesión requiere todos los requisitos existentes del perfil y la revisión automática de los campos públicos. Cada modalidad conserva su independencia. Editar un perfil retira su versión visible de sesión y exige volver a mostrarlo; no afecta las otras modalidades. Recargar o abandonar el proveedor de estado descarta los datos, sin persistencia. Las páginas abiertas directamente o en otra pestaña muestran un estado natural de perfil no disponible.

## Página pública

Las rutas estáticas `/cuidadores/domicilio`, `/cuidadores/hogar` y `/cuidadores/guarderia` quedan fuera del layout administrativo y no requieren autenticación. Comparten presentación con la vista previa privada, identidad Nidú y contenido adaptado a la modalidad.

La galería utiliza solamente las fotos seleccionadas para el perfil. Las fotografías de marca no se presentan como instalaciones de un prestador. Presentación, experiencia, especies, tamaños, ciudad y zona general, servicios habilitados con tarifas, cobertura o instalaciones, capacidad, condiciones y disponibilidad proceden del perfil. Los campos opcionales vacíos se omiten o tienen estados vacíos contextuales. No se inventan reseñas, puntuaciones, reservas, clientes ni estadísticas.

El calendario representa días y horarios declarados y fechas bloqueadas; no calcula ocupación ni confirma reservas. «Solicitar reserva» permanece inactivo con explicación comercial contextual. Nidú no recauda el dinero de los servicios de cuidado. La comunicación futura será interna; los contactos necesarios solo se compartirán entre las partes después de la aceptación del prestador y la confirmación del cliente.

Compartir transmite únicamente una presentación sin datos de contacto. No entrega una URL de sesión como enlace público permanente. No existe publicación accesible entre navegadores o dispositivos en esta entrega.

## Privacidad y separación de responsabilidades

El modelo público es una lista explícita de campos permitidos, no una copia de la cuenta ni del estado del onboarding. No contiene documentos, NIT, correo, teléfono, dirección exacta, WhatsApp ni redes sociales. No se vinculan los datos personales del registro a la página pública.

La vista previa y la publicación emplean la misma transformación pública. Los textos con patrones reconocibles de contacto o identificación no se muestran y bloquean el recorrido de publicación de sesión. Esta revisión es preventiva, no una garantía de detección semántica universal: al integrar datos reales será necesaria moderación de textos y fotografías. No hay OCR ni análisis de contenido de imágenes en esta entrega. Los archivos de fotografías no se transmiten.

La capa de publicación solo mantiene snapshots públicos en memoria. No utiliza `localStorage`, `sessionStorage`, IndexedDB, cookies, endpoints ni una base de datos ficticia. Los documentos existentes del onboarding permanecen fuera de esta capa. Todos los datos usados en QA son ficticios y se definen exclusivamente en los scripts.

## TODO de integración

- Sustituir el adaptador de publicación de sesión y eliminar sus acciones, etiquetas y montaje al disponer de publicación real. Conservar la presentación, el contrato público y las reglas de elegibilidad.
- Reemplazar los snapshots y las rutas por modalidad por lectura de perfiles publicados con identificadores estables; mantener compatibilidad de renderizado/exportación según la estrategia de contenido aprobada.
- La integración real debe comprobar membresía, verificación, completitud, autorización por cuenta y privacidad en el servidor; el frontend no constituye un control de seguridad.
- Reemplazar las URLs locales de fotografías por recursos publicados y autorizados, con tratamiento de metadatos y moderación de imágenes.
- Habilitar compartir una URL estable solamente después de que exista el perfil públicamente accesible. Retirar el resumen como sustituto del enlace si deja de ser necesario.
- Habilitar solicitudes de reserva únicamente con integración real, comunicación interna y reglas de aceptación y confirmación. No añadir pagos por servicios a Nidú.

Los archivos concretos y resultados de validación se registran al cierre de esta entrega.

## Archivos y retirada del mecanismo temporal

| Archivo | Responsabilidad | Al integrar publicación real |
| --- | --- | --- |
| `src/features/care-profiles/session-publications.tsx` | Snapshots públicos aislados y operaciones de mostrar/retirar por modalidad | Eliminar el proveedor, hook y operaciones de sesión |
| `src/app/(demo)/layout.tsx` | Montaje del proveedor temporal común a panel y páginas públicas | Retirar el envoltorio temporal |
| `src/features/onboarding/demo-state.tsx` | Invalidar la vista de sesión al editar o retirar una modalidad | Eliminar la dependencia de `useSessionPublications`; integrar las transiciones reales del borrador |
| `src/features/care-profiles/publication-controls.tsx` | Acciones y estado explícito de sesión; bloqueo de publicación real | Sustituir acciones de sesión por comandos autorizados y resultados reales |
| `src/features/care-profiles/public-profile-page.tsx` | Lectura de la vista visible en sesión y estado no disponible | Leer datos del repositorio público; retirar acceso al estado de sesión y su enlace al panel |
| `src/features/care-profiles/use-public-profile.ts` | Adaptar borrador privado a datos públicos seguros | Desacoplar del contexto de onboarding; conservar la separación de datos |
| `src/features/care-profiles/public-profile-model.ts` | DTO público, revisión de texto, elegibilidad temporal y resumen compartido | Retirar `canShowInSession`, revisar fuentes de fotos autorizadas; conservar lista de campos permitidos |
| `src/features/care-profiles/public-profile-view.tsx` | Presentación común, compartir resumen y reserva inactiva | Conectar capacidades reales sin introducir acceso a datos en la presentación |
| `src/features/care-profiles/public-availability.tsx` | Calendario del horario declarado | Integrar disponibilidad confirmable y conflictos solo cuando exista el motor real |
| `src/app/(demo)/cuidadores/*` | Tres rutas estáticas independientes del panel | Sustituir identificación por modalidad por identificadores públicos estables |

Se conservan y reutilizan `public-profile.css`, la vista compartida, las opciones de tamaño/zona general, las condiciones de domicilio y las reglas de membresía. Los cambios de `profile-preview.tsx`, `profile-editor.tsx` y `provider-dashboard/profile-cards.tsx` conectan la nueva presentación y acciones a la implementación existente. Las fotografías locales continúan bajo el ciclo de vida del proveedor del borrador; invalidar antes de editar evita snapshots con URLs revocadas.

## Validación final

- `npm.cmd run lint`, `npm.cmd run typecheck` y `npm.cmd run build`: código de salida 0. Build generó 23 páginas, incluidas 20 rutas de aplicación, y normalizó 20 alias de segmentos para navegación estática en Windows.
- `publication-model.cjs`: exitoso; verificó las tres modalidades, reglas reales de membresía/verificación, completitud, DTO permitido, independencia del snapshot y filtros de datos privados.
- `publication.cjs`: exitoso sobre la exportación estática, con 23 auditorías sin infracciones axe ni desbordamientos. Cubrió 320, 360, 390, 768, 1024 y 1440 px; las tres páginas públicas; vistas previas; calendario por teclado y fechas bloqueadas; compartir mediante API nativa, portapapeles y alternativa ante denegación; edición/despublicación independiente; datos privados excluidos; ausencia de almacenamiento/envíos; otra pestaña y recarga vacías.
- Sin errores JavaScript ni HTTP en la ejecución final. Se inspeccionaron visualmente las capturas de domicilio a 320 y 1440 px. No se generaron imágenes.
- Se actualizaron los selectores afectados de `dashboard.cjs`, `editor.cjs`, `export.cjs` y `personal.cjs`; sus informes anteriores se conservan como evidencia histórica, sin volver a ejecutar esas suites completas. La nueva suite cubre los recorridos modificados.

Evidencia: [controles finales](validation/provider/publication-checks.json), [navegador](validation/provider/publication-report.json) y [modelo](validation/provider/publication-model-report.json). No quedan fallos abiertos en esta entrega.

Durante la validación se resolvieron tres incidencias del procedimiento: captura de salida de npm en PowerShell con código 1 pese a completar la exportación (build directo posterior: 0), arranque del navegador mientras se regeneraba `out/` (ruta 404 transitoria) y creación de una segunda página desde el contexto implícito de Playwright (sustituido por un contexto explícito). No requirieron cambiar las reglas del producto. El detalle se conserva en `publication-checks.json`; el primer log de compilación se conserva en `publication-build.log`.

Los límites pendientes son los propios del alcance aprobado: visibilidad limitada a la sesión, publicación real bloqueada, ausencia de reservas/autenticación/pagos/persistencia y moderación de contenido pendiente de integración. Chrome y axe no sustituyen pruebas con todos los motores, dispositivos o lectores de pantalla.
