# Manutenção de UI e consultas — 27/12/2026

Base `baddfc607d7f0ceb9725cf99edfc80e0c3490de9` (#236). Consulta ao registro npm na rodada das 06h21 (Brasília), congelada em 28 versões dentro do mesmo major. Mudança exclusivamente nas famílias Radix UI e TanStack React Query; lockfile altera 48 versões (28 diretas + 20 transitivas associadas), sem outras famílias. Node 24 mantido, sem alteração de dados, SQL, credenciais, workflows ou reativação Supabase remoto.

## Versões congeladas

- `@radix-ui/react-accordion@1.3.8`
- `@radix-ui/react-alert-dialog@1.2.8`
- `@radix-ui/react-aspect-ratio@1.2.6`
- `@radix-ui/react-avatar@1.3.7`
- `@radix-ui/react-checkbox@1.4.8`
- `@radix-ui/react-collapsible@1.2.8`
- `@radix-ui/react-context-menu@2.5.3`
- `@radix-ui/react-dialog@1.3.8`
- `@radix-ui/react-dropdown-menu@2.3.3`
- `@radix-ui/react-hover-card@1.3.3`
- `@radix-ui/react-label@2.1.23`
- `@radix-ui/react-menubar@1.3.3`
- `@radix-ui/react-navigation-menu@1.4.8`
- `@radix-ui/react-popover@1.5.1`
- `@radix-ui/react-progress@1.2.7`
- `@radix-ui/react-radio-group@1.5.8`
- `@radix-ui/react-scroll-area@1.4.7`
- `@radix-ui/react-select@2.5.3`
- `@radix-ui/react-separator@1.2.6`
- `@radix-ui/react-slider@1.7.3`
- `@radix-ui/react-slot@1.5.6`
- `@radix-ui/react-switch@1.4.8`
- `@radix-ui/react-tabs@1.2.8`
- `@radix-ui/react-toast@1.3.8`
- `@radix-ui/react-toggle@1.2.7`
- `@radix-ui/react-toggle-group@1.2.8`
- `@radix-ui/react-tooltip@1.5.3`
- `@tanstack/react-query@5.108.11`

## Evidências

- Base e candidato `npm ci` limpo em Node 24.24.0/npm 11.21.3, npm ls íntegro, auditorias npm geral e produção zero vulnerabilidades; typecheck, lint, Vercel ignore-policy e contrato de imagem de login aprovados.
- 36 suites/220 testes, cobertura idêntica à versão publicada (85,47% statements, 71,18% branches, 92,32% functions, 88,58% lines). Replay do snapshot 51893435037/17894480193, SHA-256 59ecb027720b13c333810c2ce4b68c4529b6d415690333e858bf7178ea76104e: 163 escolas, 370 contas, 539 parcelas e seis dimensões MATURE, identidade, dados e evidências preservados. Checkout público histórico do Conciliador 99d73f4, sem banco real.
- 178 fórmulas verificadas no template, build 76 arquivos (15 hashes iguais ao baseline; nomes de chunks evoluem), bundle inicial 250,2 → 253,1 KiB gzip (+2,9, margem de 76,9 sob o limite 330). Manifesto web e Workbox byte a byte iguais.
- Chromium 161.0.8219.4 (Google Chrome for Testing, mesma versão do ambiente Playwright) com 1 worker: 22/22 casos aprovados na repetição integral com condições estáveis. Primeira execução sob pressão de memória concorreu com outras tarefas e teve 20/22, com timeouts de página em carregamento/clique instável; novos testes passaram nas duas. Após liberação de recursos, repetição sem relaxar timeouts/asserções aprovou todos, incluindo acessibilidade, navegação móvel, RPC mock, consulta e drill-down. Três testes adicionais versionados para foco/menu administrativo por teclado, foco modal e Escape sem RPC de gravação, select com seleção por teclado e devolução de foco.
- Prévia compilada com variáveis fictícias: SW ativado e controlador, 74 declarações/72 URLs únicas realmente no CacheStorage, template 33.487 bytes HTTP 200 online e offline; nenhuma API nem HTML de navegação cacheada ou disponível offline. Mock removido antes de bloquear a rede para evitar falso positivo. Sem acesso a banco institucional.
- SHA-256 do lockfile candidato: `327cefa6e6a1084aa449740a8618e9607e78e9cc48e3e4949945916aa15a674c`.

A publicação deve ser confirmada por CI, SHA e Vercel READY, sem flexibilizar as proteções.
