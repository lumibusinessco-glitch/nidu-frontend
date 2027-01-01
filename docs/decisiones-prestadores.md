# Prestadores: decisiones de producto y arquitectura

Fecha: 27 de diciembre de 2026. Estas decisiones corresponden a los entregables 2, 3 y 4 y prevalecen sobre las restricciones de alcance anteriores del kit. El material de `nidu-front-kit-codex/` se conserva intacto.

## Identidad y perfiles

Una identidad representa a una persona natural o jurídica y administra una cuenta comercial desde un único panel. La cuenta admite cero perfiles durante la entrada inicial y entre uno y tres al finalizar la selección. Cada modalidad puede existir una sola vez: domicilio, hogar y guardería/hotel. No existe facturación por sede.

Los perfiles tienen presentación, servicios, tarifas, fotos, disponibilidad y requisitos propios. Reservas, calificaciones, clientes y estadísticas permanecen vacíos: no se generan datos comerciales de ejemplo. La agenda consolidada es una integración futura que deberá detectar conflictos cuando varios servicios dependan del mismo cuidador; esta entrega no reserva ni calcula ocupación.

## Membresía mensual, COP

| Perfiles distintos | Básico | Premium |
| --- | ---: | ---: |
| 1 | $49.000 | $99.000 |
| 2 | $69.000 | $129.000 |
| 3 | $89.000 | $159.000 |

El desglose explica el total del paquete: primer perfil y adicionales, no membresías independientes por perfil. Registro y configuración gratuitos; hoy se paga $0. Premium aparece como «Próximamente» y no se contrata. No se cobra comisión por reserva.

La publicación real requiere una membresía activa, verificación real y requisitos completos del perfil. El paso de revisión de datos no concede verificación de correo ni de identidad. No existe ningún control que active membresías o publique perfiles para otras personas en esta fase. Desde el 30 de diciembre se permite un recorrido independiente de visibilidad en la sesión, descrito en [perfiles-publicos.md](perfiles-publicos.md), sin modificar esas condiciones.

Los importes se editan en pesos colombianos enteros positivos. Capacidad y duración de visitas también requieren enteros positivos. Para considerar completos los servicios, debe existir al menos uno habilitado y todos los habilitados deben tener nombre y tarifa válidos; un servicio incompleto deshabilitado no se muestra en la vista previa. La configuración puede permanecer incompleta como borrador.

## Prototipo y datos

Las rutas `/registro/prestador` y `/negocio` son demostraciones públicas; no representan un registro ni un área autenticada. Desde la revisión de UX del 29 de diciembre, el tercer paso muestra los datos de contacto para revisarlos. Se retiraron el código ilustrativo, su indicador de comprobación y las acciones de creación o verificación simuladas. No se envían correos, crean usuarios ni solicitan contraseñas.

Un contexto React tipado, limitado al grupo de rutas de demostración, conserva los borradores durante la navegación cliente. Esta decisión reemplaza la prohibición genérica de estado compartido del kit por la necesidad explícita del prototipo. No se utiliza localStorage, sessionStorage, IndexedDB, cookies de sesión ni servidores para persistir datos. Recargar, cerrar la pestaña o abandonar el grupo de demostración reinicia los borradores. Los datos de las pruebas automatizadas se limitan a los scripts de QA; no se precargan ni se recomiendan en la interfaz.

Las fotografías elegidas por el usuario solo se previsualizan localmente. No se suben archivos. Las fotografías de marca siguen siendo las aprobadas en `public/brand/`, con créditos originales; no representan perfiles reales de Nidú.

## Implementación

Next.js App Router, TypeScript strict, Tailwind y exportación estática. Rutas concretas para los tres editores; no se depende de rutas dinámicas resueltas por un servidor. La landing conserva composición, marca, tipografía y fotografías; se actualizan sus precios y enlaces de prestadores.

Responsabilidades: `onboarding` contiene el wizard y el proveedor del estado compartido de demostración, `provider-dashboard` el panel, `care-profiles` los perfiles y editores y `membership` los precios y condiciones de membresía. El proveedor se monta en el layout del grupo `(demo)` para sobrevivir a la navegación entre registro y panel. Las reglas compartidas se consumen desde las distintas vistas, sin duplicar tablas comerciales.

Los contratos de integración futura describen necesidades del frontend; no son clientes HTTP operativos, endpoints, autenticación simulada ni un backend ficticio. Una futura integración deberá proporcionar identidad y cuenta comercial, verificación, persistencia de perfiles/fotos, membresía y control de conflictos de agenda antes de habilitar publicación o reservas.

La disponibilidad se configura por perfil con días de la semana, un horario de atención y fechas concretas bloqueadas mediante el selector de calendario del navegador. Las tarifas nocturnas se definen como servicios; el horario de atención no calcula estancias. No existe detección de conflictos ni confirmación de disponibilidad para reservas.

Las seis rutas de editor/vista previa son archivos estáticos concretos. El hook `postbuild` normaliza mediante copias de contenido idéntico los nombres de segmentos RSC afectados por separadores Windows en Next 16.5.3; no altera `node_modules`, no añade APIs y es inocuo cuando la exportación ya tiene los nombres correctos. La causa y las pruebas están en el informe de validación.

## Verificación

La evidencia de esta entrega se registra en `docs/validation/provider/`. Los informes anteriores en `docs/validation/` describen la primera landing y son históricos: sus aserciones de ausencia de formularios y CTA de prestadores como diálogo ya no aplican al nuevo alcance.

## Revisión de experiencia de usuario · 29 de diciembre de 2026

La interfaz usa lenguaje comercial y estados vacíos contextuales. Las limitaciones de prototipo, persistencia e integraciones se documentan exclusivamente aquí y en `revision-ux.md`. No se muestran avisos de demostración ni confirmaciones de operaciones no realizadas. Esta decisión reemplaza los requisitos anteriores de avisos técnicos visibles y código ilustrativo. Se conservan seis pasos, membresía sin activar, verificación pendiente, perfiles en borrador y publicación bloqueada. Premium sigue Próximamente. Los detalles y evidencias de esta revisión están en `revision-ux.md`.

## Identificación por tipo de prestador · 29 de diciembre de 2026

El paso 2 distingue persona natural y jurídica con campos y validación específicos. La identificación y el NIT permanecen privados, separados de los perfiles, sin persistencia ni transmisión. La revisión los enmascara y nunca concede verificación. Al cambiar de tipo se conserva contacto/ubicación y se descarta la identificación de la variante anterior. Las reglas de captura, límites y resultados están en [onboarding-identificacion.md](onboarding-identificacion.md). Esta decisión sustituye los campos anteriores de país y clasificación independiente/empresa.
