<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Diretrizes de Especialistas do Projeto (mkt4restaurants)

Sempre consulte e siga rigorosamente as instruções especializadas contidas na pasta `.rules/` antes e durante a criação, edição ou refatoração de código, layouts e textos:

- **[copywriter.md](.rules/copywriter.md)**: Diretrizes de tom de voz direto, ousado e persuasivo, focado em restaurantes com conceito e posicionamento bem definidos (de fine dining a operações acessíveis). Consulte sempre ao escrever ou alterar textos, headlines, CTAs e mensagens.
- **[designer.md](.rules/designer.md)**: Diretrizes de direção de arte, estética visual ousada e de alto impacto, tokens de design (paleta de alto contraste, tipografia marcante), equilíbrio de layout (evitar elementos órfãos em grades) e padrões responsivos. Consulte sempre ao criar ou ajustar layouts e componentes visuais.
- **[developer.md](.rules/developer.md)**: Diretrizes de arquitetura Front-End com Next.js 16, React 19 e Tailwind CSS v4, incluindo o uso estrito de **nomenclatura semântica de classes** (evitando nomes baseados puramente na apresentação visual), regras de linting e boas práticas. Consulte sempre ao programar ou refatorar código.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
