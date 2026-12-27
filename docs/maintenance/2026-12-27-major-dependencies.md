# Manutenção das dependências major — 27/12/2026

Base verificada: `becc56d6ab36a730c6a73a9e812d126943d63267` (PR #234).

## Decisões e escopo

- #226: `@hookform/resolvers` 5.9.2 → 7.0.26. Peers verificados: React Hook Form 7.94.0 e Zod 4.6.7 satisfazem os requisitos. Os dois consumidores são Login e RedefinirSenha; nenhuma regra de autenticação ou schema sofreu mudança. Acrescentada regressão E2E para confirmar que senha divergente é rejeitada sem PUT à API; a asserção de redirect preserva a mesma origem em qualquer porta.
- #228: `@testing-library/jest-dom` 6.9.1 → 8.0.0; Vitest 5.1.2, DOM Testing Library 10.4.2 e Node 24 atendem aos novos peers.
- #213: `vite-plugin-pwa` 1.3.0 → 2.0.0. O breaking change é o suporte ao assets-generator 2; a aplicação não depende dele. Workbox 7.4.1 e override estrito glob 14.0.9 preservados; nenhuma configuração de cache foi modificada.
- #227: `@types/node` 26.6.12 testado temporariamente (typecheck aprovado), mas **não integrado**. O runtime declarado, CI e ambiente de validação são Node 24.x; tipos 26 podem permitir APIs ainda indisponíveis na produção. 24.19.5 é a última versão da linha 24 no registro npm em 27/12; mantida. Só migrar em conjunto com futura decisão sobre runtime.
- Versões dos três majors fixadas no lockfile; nenhum framework adicional, credencial, banco, RLS, SQL, regra financeira, fixture, template ou workflow alterado.

## Evidência reproduzida no Linux

Node 24.24.0 e npm 11.21.3. Baseline e candidato clean npm ci; ambos com typecheck, lint, testes, build e bundle OK. Candidato: `npm run validate` integralmente aprovado, incluindo:
- Vitest 36 suites/220 testes, statements 85,47%, branches 71,18%, functions 92,32%, lines 88,58%;
- replay real offline do snapshot de 26/12, artefato 17894480193/run 51893435037, SHA-256 59ecb027720b13c333810c2ce4b68c4529b6d415690333e858bf7178ea76104e: 163 escolas, 370 contas, 539 parcelas e seis dimensões MATURE, valores e destinos preservados. O snapshot foi o checkout do Conciliador no commit da publicação correspondente; sem escrita;
- auditoria do template: 178 fórmulas e estrutura verificada; contrato de materialização da imagem de login aprovado, artefato gerado não versionado neste lote.
- bundle inicial 250,0 → 250,1 KiB gzip, orçamento 330; build 76 arquivos em ambos, 15 hashes iguais (cadeia de imports alterada por resolver e chunks com nomes de conteúdo). Manifesto Web App e código Workbox byte a byte iguais. As 74 entradas do precache representam 72 URLs únicas em ambos; favicon e template já duplicados na declaração anterior.
- teste independente no Chromium 158.0.8127.0, pacote temporário @sparticuz/chromium 158.0.1 (CDN oficial Playwright 403), sem adicioná-lo ao projeto: 19/19 E2E, incluindo acessibilidade, autenticação, fluxo de unidades, RPC simulado, visão anual e drill-down; porta de execução isolada, fixture existente.
- prévia real compilada com as variáveis fictícias da CI: Service Worker ativo e controlador, 72 recursos únicos no CacheStorage iguais à declaração; template 33.487 bytes respondendo tanto online quanto offline (HTTP 200); resposta mock de API disponível online não cacheada; sem API ou HTML shell de navegação offline, conforme política vigente de não servir estado financeiro desatualizado. Teste via Playwright, CacheStorage e `context.setOffline(true)`, somente localhost e API fictícia.
- npm audit geral/prod 0 vulnerabilidades, npm ls íntegro, Vercel ignore-policy self-test passou. Knip produção informativo (CI usa continue-on-error) permaneceu com mesmas contagens na base e candidato: 32 arquivos, 23 dependências, 1 dependência não listada, 53 exports e 21 tipos; limpeza fora do escopo.
- Banco local Supabase não executado na nuvem sem Docker. Contratos financeiros validados por replay e testes existentes; nenhum arquivo Supabase alterado, nenhuma ativação do projeto remoto inativo e nenhuma operação financeira.
- SHA-256 do package-lock.json candidato: ac0c0fc6f69bb5f69dbbbd54452c5819feb35bcdbfbf49c8592caa0ab5078974.

A publicação é verificável separadamente por SHA GitHub e deployment Vercel, não presumida por esta documentação.

## Complemento — patch de resolvers posterior ao #235

A atualização automática #226 avançou durante a primeira rodada para 7.0.27. Na nova consulta ao registro npm, a versão publicada mais recente era **7.0.29**; fixada esta versão para encerrar esta rodada. O `npm diff` de 7.0.26 → 7.0.29 revelou mudanças no módulo comum de resolvers, Joi/io-ts e suporte do peer opcional ata-validator. O projeto usa apenas Zod; peers de Zod e React Hook Form permanecem compatíveis. Lockfile altera exclusivamente o pacote resolvers e seu peer opcional (nenhuma versão transitiva adicional). SHA-256: `8298bdbe2dacc010160c96f38fcf746f00b6072a51a5ca789fe8ed6222214b7a`.

Validação repetida: `npm run validate` com replay do mesmo snapshot (220/220, cobertura idêntica, 178 fórmulas, build de 76 arquivos, bundle 250,1/330 KiB); auditorias geral e produção 0 vulnerabilidades; npm ls íntegro. Chromium passou 19/19 E2E com os dois consumidores Zod, inclusive confirmação de senha divergente. Nova prévia compilada com configuração fictícia: 74 entradas declaradas/72 URLs únicas precacheadas, Web App Manifest idêntico, template 33.487 bytes HTTP 200 online e offline, sem cache de API ou HTML de navegação. Nenhuma alteração de código de negócio, infraestrutura ou dados.
