<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Regla obligatoria de experiencia de usuario de Nidú

Toda interfaz debe usar lenguaje comercial, natural, cálido y útil para el usuario final. Esta regla aplica a landing, onboarding, panel, editores, vistas previas, metadatos, validaciones y futuros desarrollos.

- No mostrar mensajes técnicos, avisos de prototipo o demostración, datos de prueba, referencias al backend ni explicaciones de funcionalidades no implementadas. Documentar esas limitaciones exclusivamente en `docs/`.
- Usar estados vacíos contextuales y mostrar solo controles que aporten valor al flujo actual. Ocultar acciones no disponibles e innecesarias, en lugar de abrir avisos explicando su ausencia.
- No simular ni afirmar registros, verificaciones, guardados persistentes, pagos, reservas o publicaciones exitosas. No convertir una revisión de datos en una verificación de identidad. Mantener las restricciones de publicación y los estados comerciales veraces: borrador, verificación pendiente y membresía sin activar.
- Mantener Premium visible como «Próximamente», sin contratación. Conservar precios, modalidades únicas, reglas comerciales, identidad visual, accesibilidad, responsive y arquitectura aprobados.
- El recorrido actual conserva seis pasos; el tercero revisa los datos ingresados. La creación de cuenta y el código de correo no se muestran mientras no exista una integración real. No añadir operaciones ficticias para completar el flujo.
- Al cambiar textos o controles, actualizar las pruebas afectadas y verificar los recorridos, el teclado y las resoluciones correspondientes. No ocultar problemas mediante mensajes de éxito ni eliminar validaciones funcionales.

Estas instrucciones reemplazan las indicaciones anteriores que exigían avisos de demostración o una verificación simulada en pantalla. Las decisiones y los límites técnicos se mantienen en `docs/decisiones-prestadores.md` y `docs/revision-ux.md`; no modificar el kit original.
