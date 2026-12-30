# Prompt inicial para Codex — Nidú
Actúa como Tech Lead del repositorio nidu-front. Lee AGENTS.md, docs/brand.md y la referencia visual docs/reference/index.html antes de trabajar. Delega la implementación a nuestro agente personalizado nidu_frontend; espera sus resultados, revisa el código y ejecuta las validaciones. Si el cliente no detecta el agente, identifícalo explícitamente y pide reiniciar la sesión en el proyecto confiable, sin cambiar permisos globales.

Objetivo: construir únicamente la landing pública de Nidú como primer incremento de frontend, con Next.js App Router, TypeScript strict, Tailwind y una salida estática económica. Reutiliza el logo de casita con corazón, Manrope, paleta exacta y fotos Pexels de public/brand. Usa la referencia visual aprobada para mantener su identidad, pero implementa componentes mantenibles; no copies el prototipo como un gran archivo.

Secciones:
1. Header con logo, navegación y llamada a ofrecer servicios; menú móvil accesible.
2. Hero: “El amor por las mascotas nos conecta.” Explica que Nidú conecta familias con cuidadores y ofrece nuevas oportunidades a quienes cuidan con amor. Dos CTA: Buscar cuidador y Ofrecer mis servicios.
3. Tres modalidades: cuidado a domicilio, hogares de cuidado, guarderías y hoteles.
4. Cómo funcionará la plataforma: encontrar, solicitar reserva y calificar cuando esté operativa.
5. Beneficios para prestadores: visibilidad, tarifas propias, agenda, sin comisión.
6. Membresías: Básico $49.000 COP/mes, Premium $99.000 COP/mes marcado Próximamente, precios previstos. Básico: perfil público, reservas, agenda, servicios/tarifas, 10 fotos, clientes/mascotas, reseñas y estadísticas básicas. Premium: destacados, estadísticas avanzadas, promociones, gestión de empleados, fidelización, reportes y lista de espera. No habilitar contratación o cobro en esta primera entrega.
7. CTA final doble y footer con créditos fotográficos.

Implementar navegación y diálogos informativos; los CTA de interés pueden mostrar una vista preliminar y explicar qué llegará. No recolectar correo real ni guardar PII mientras no exista backend; no simular recepción, login o reservas. No desarrollar autenticación, marketplace, paneles, suscripciones ni API en esta entrega.

Patrones: src/app página/layout; src/features/landing/components y content tipado; componentes UI compartidos cuando realmente se reutilicen. Tokens de diseño globales; accesibilidad, SEO y rendimiento. Mobile-first sin overflow ni elementos cortados, menú accesible, objetivos táctiles y teclado. No instalar dependencias innecesarias. Mantén el lockfile.

Entregables: landing ejecutable localmente, README con comandos, npm run lint, npm run typecheck (crear script tsc --noEmit), npm run build e inspección visual móvil/tablet/escritorio si hay navegador; documentar lo que no se ejecutó. No publicar ni crear servicios de nube. Al terminar lista cambios y evidencias.
