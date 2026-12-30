# Instalar el kit de Nidú en nidu-front
Este archivo ZIP contiene instrucciones, agente y recursos de marca, no una aplicación Next.js completa.
1. Abre una terminal dentro de tu carpeta vacía nidu-front. Verifica git --version, node --version y npm --version (Node LTS compatible).
2. Inicializa Git: git init.
3. Antes de extraer el kit, ejecuta:
   npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --no-cache-components --no-agent-feedback --no-agents-md
   Si hay preguntas, selecciona TypeScript, ESLint, Tailwind, src y App Router; no React Compiler ni funcionalidades experimentales. Si tu versión no acepta alguna opción, verifica --help y selecciona su equivalente.
4. Extrae el contenido del ZIP directamente dentro de nidu-front (conservar .codex y no añadir una carpeta intermedia). No reemplazar package.json ni lockfile. Si Next generó AGENTS.md, combinar las indicaciones en lugar de descartar las de Next.
5. Abre la carpeta local como proyecto de confianza en Codex (app/CLI/IDE; no cambiar políticas globales). En CLI ejecuta codex desde la carpeta.
6. Copia el contenido de PROMPT-LANDING.md en un nuevo chat de Codex. Si el agente no aparece, abre una sesión nueva después de verificar .codex/agents/nidu_frontend.toml.
7. Tras la implementación: npm run dev para ver localhost:3000; npm run lint, npm run typecheck y npm run build. Con output export la versión final quedará en out/. Revisar navegador móvil, tablet y escritorio.
8. Solo después de revisar: git status, git add . y git commit -m "feat: landing de Nidu". No requiere GitHub ni servidor.
