import { Blob as NodeBlob } from "node:buffer";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { fetchLatestEngineFinancialSnapshot, mergeEngineSnapshotRepasses } from "@/lib/engineFinancialSnapshot";
import { hydratePublishedSnapshot, prepareFinancialPublicationPayload } from "../../scripts/sync-financial-snapshot.mjs";

const root = process.env.PDDE_SNAPSHOT_REPLAY_ROOT;
describe.skipIf(!root)("replay offline do snapshot público oficial", () => {
  it("preserva todas as linhas, valores, identidade e evidências no backend e na interface", async () => {
    const manifest = JSON.parse(readFileSync(`${root}/data/pdde-2026-snapshot.json`, "utf8"));
    expect(manifest.source.workflowRunId).toBe(51893435037);
    expect(manifest.source.artifactId).toBe(17894480193);
    const real = await hydratePublishedSnapshot(manifest, (part: string) => readFileSync(`${root}${part}`, "utf8"));
    expect(real.snapshotDigest).toBe("59ecb027720b13c333810c2ce4b68c4529b6d415690333e858bf7178ea76104e");
    const payload = prepareFinancialPublicationPayload(real.snapshot, manifest, real.snapshotDigest);
    expect(payload.schools).toHaveLength(163);
    expect(payload.accounts).toHaveLength(370);
    expect(payload.repasses).toHaveLength(539);
    expect(payload.dimensions.map((d: { coverageObserved: number; qualityStatus: string }) => [d.coverageObserved, d.qualityStatus])).toEqual(Array.from({ length: 6 }, () => [163, "MATURE"]));
    const key = (inep: string, action: string, installment: string) => [inep, action, installment].join("|");
    const expected = new Map(payload.repasses.map((r) => [key(r.inep, r.action, r.installment), r]));
    expect(expected.size).toBe(539);
    for (const r of payload.repasses) {
      if (!r.account) continue;
      expect(payload.accounts.filter((a) => a.inep === r.inep && a.program === r.program && a.bank === r.account.bank && a.agency === r.account.agency && a.account === r.account.account)).toHaveLength(1);
    }
    vi.stubGlobal("Blob", NodeBlob);
    vi.stubGlobal("fetch", async (url: string) => new Response(readFileSync(`${root}/data/${url.split("/").at(-1)}`, "utf8")));
    try {
      const { snapshot } = await fetchLatestEngineFinancialSnapshot();
      const units = payload.schools.map((s) => ({ id: s.inep, inep: s.inep, designacao: s.sme, nome: s.name }));
      const rows = mergeEngineSnapshotRepasses({ databaseRows: [], units, snapshot });
      expect(rows).toHaveLength(539);
      expect(new Set(rows.map(r => key(r.inep!, r.acao, r.parcela))).size).toBe(539);
      for (const r of rows) {
        const match = expected.get(key(r.inep!, r.acao, r.parcela));
        expect(match).toBeDefined();
        expect([r.programa, r.valor_programado, r.valor_pago, r.data_pagamento, r.data_ordem_pagamento, r.custeio_programado, r.capital_programado, r.custeio_pago, r.capital_pago]).toEqual([match.program, match.programmed, match.paid, match.paymentDate, match.paymentOrderDate, match.programmedCusteio, match.programmedCapital, match.paidCusteio, match.paidCapital]);
      }
      const special = rows.find(r => r.acao === "PDDE Diversidades — Educação Especial");
      expect(special).toMatchObject({ programa: "PDDE EQUIDADE", valor_pago: 2490, custeio_pago: 1992, capital_pago: 498, data_liberacao_pddeinfo: "2026-12-16", data_pagamento_sigef: "2026-12-17", data_ordem_pagamento: null, credito_bancario_confirmado: false, data_credito_bancario: null });
      expect(rows.find(r => r.acao === "Educação Conectada (destinação 2024)")).toMatchObject({ programa: "PDDE QUALIDADE", valor_programado: 2451, valor_pago: null, custeio_pago: null, capital_pago: null, data_pagamento_sigef: null, data_liberacao_pddeinfo: null });
    } finally { vi.unstubAllGlobals(); }
  });
});
