import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildNormalizedPublicationPayload } from "../../scripts/lib/financial-publication.mjs";
import { mergeEngineSnapshotRepasses, type EngineFinancialSnapshot } from "@/lib/engineFinancialSnapshot";
import { groupFinanceiroByProgram } from "@/lib/financeiroPDDE";
import { RecursosPDDEPanel } from "@/components/RecursosPDDEPanel";
const source = { workflowRunId: 1, artifactId: 2, artifactName: "sigef-full-163-2026" };
const manifest = { publishedAt: "2026-12-26T05:14:27.361Z", source };
const account = { bank: "001", agency: "0123", number: "0001234567" };
const paid = { installment: "P1", programmedCents: 249000, paymentInformedCents: 249000, paymentInformedDate: "2026-12-17", paymentOrderDate: null, releaseDate: "2026-12-16", sigefPaymentDate: "2026-12-17" as string | null, sigefOrderBank: "123456", account, creditEvidence: { status: "Consulta inconclusiva", date: null as string | null, amountCents: null as number | null, document: null as string | null }, breakdown: { programmedCusteioCents: 199200, programmedCapitalCents: 49800, paidCusteioCents: 199200, paidCapitalCents: 49800 } };
const programmed = { ...paid, programmedCents: 245100, paymentInformedCents: 0, paymentInformedDate: null, releaseDate: null, sigefPaymentDate: null, sigefOrderBank: null, breakdown: { programmedCusteioCents: 0, programmedCapitalCents: 245100, paidCusteioCents: 0, paidCapitalCents: 0 } };
const school = { inep: "33000001", sme: "0400001", name: "Teste" };
const programs = [
  { name: "PDDE Diversidades — Educação Especial", installments: [paid] },
  { name: "Educação Conectada (destinação 2024)", installments: [programmed] },
  { name: "Educação Conectada", installments: [paid] },
];
const snapshot = { ...manifest, portfolio: { fiscalYear: 2026 }, schools: { [school.inep]: { school, programs, accounts: [{ program: programs[0].name, bank: account.bank, agency: account.agency, account: account.number }, { program: programs[1].name, bank: account.bank, agency: account.agency, account: "0001234568" }] } } } satisfies EngineFinancialSnapshot & { schools: Record<string, unknown> };
describe("destinações oficiais do snapshot de dezembro", () => {
  it("normaliza duas ações distintas, preserva valores e contas, e rejeita ação desconhecida", () => {
    const result = buildNormalizedPublicationPayload(snapshot, manifest);
    expect(result.repasses).toHaveLength(3);
    expect(result.repasses).toEqual(expect.arrayContaining([
      expect.objectContaining({ program: "PDDE EQUIDADE", action: programs[0].name, installment: "P1", paid: 2490, paidCusteio: 1992, paidCapital: 498, paymentDate: "2026-12-17", paymentOrderDate: null }),
      expect.objectContaining({ program: "PDDE QUALIDADE", action: programs[1].name, programmed: 2451, paid: null, paidCapital: null, paymentDate: null, paymentOrderDate: null }),
      expect.objectContaining({ program: "PDDE QUALIDADE", action: programs[2].name, paid: 2490 }),
    ]));
    expect(result.accounts.map((a: { program: string }) => a.program)).toEqual(["PDDE QUALIDADE", "PDDE EQUIDADE"]);
    const unknown = structuredClone(snapshot);
    unknown.schools[school.inep].programs[0].name = "PDDE Diversidades — Outro";
    expect(() => buildNormalizedPublicationPayload(unknown, manifest)).toThrow("Programa financeiro não reconhecido");
  });

  it("mostra as três ações e distingue liberação, SIGEF, ordem e crédito bancário", () => {
    const rows = mergeEngineSnapshotRepasses({ databaseRows: [], units: [{ ...school, id: "unit", designacao: school.sme, nome: school.name }], snapshot });
    expect(rows).toHaveLength(3);
    render(<RecursosPDDEPanel programas={groupFinanceiroByProgram([], rows, 2026)} />);
    const special = within(screen.getByRole("region", { name: programs[0].name }));
    expect(special.getByText("Liberação PDDEInfo: 16/12/2026")).toBeVisible();
    expect(special.getByText("Pagamento SIGEF: 17/12/2026")).toBeVisible();
    expect(special.getByText("17/12/2026")).toBeVisible();
    expect(special.getByText("Ordem bancária SIGEF: 123456")).toBeVisible();
    expect(special.getByText("Crédito bancário não confirmado.")).toBeVisible();
    expect(special.getByText("Pago")).toBeVisible();
    expect(special.getByText("Pagamento identificado")).toBeVisible();
    expect(special.getByText("Valor pago")).toBeVisible();
    const historical = within(screen.getByRole("region", { name: programs[1].name }));
    expect(historical.getAllByText("Programado").length).toBeGreaterThan(0);
    expect(historical.queryByText("Pago")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: programs[2].name })).toBeVisible();
  });

  it("preserva a data oficial original mesmo sem data SIGEF e sem evidência bancária", () => {
    const changed = structuredClone(snapshot);
    changed.schools[school.inep].programs[0].installments[0].sigefPaymentDate = null;
    const rows = mergeEngineSnapshotRepasses({ databaseRows: [], units: [{ ...school, id: "unit", designacao: school.sme, nome: school.name }], snapshot: changed });
    const special = rows.find(row => row.acao === programs[0].name)!;
    expect(special.data_pagamento).toBe("2026-12-17");
    expect(special.data_pagamento_sigef).toBeNull();
    const { rerender } = render(<RecursosPDDEPanel programas={groupFinanceiroByProgram([], [special], 2026)} />);
    expect(screen.getByText("17/12/2026")).toBeVisible();
    expect(screen.getByText("Pagamento SIGEF: —")).toBeVisible();
    expect(screen.getByText("Pago")).toBeVisible();
    expect(screen.getByText("Crédito bancário não confirmado.")).toBeVisible();
    rerender(<RecursosPDDEPanel programas={groupFinanceiroByProgram([], [{ ...special, data_pagamento_sigef: "2026-12-19" }], 2026)} />);
    expect(screen.getByText("17/12/2026")).toBeVisible();
    expect(screen.getByText("Pagamento SIGEF: 19/12/2026")).toBeVisible();
    expect(screen.getByText("Pago")).toBeVisible();
  });

  it("mantém o mesmo status oficial no fallback legado e com crédito localizado", () => {
    const changed = structuredClone(snapshot);
    changed.schools[school.inep].programs[0].installments[0].creditEvidence = {
      status: "Crédito localizado", date: "2026-12-18", amountCents: 249000, document: "fixture",
    };
    const rows = mergeEngineSnapshotRepasses({ databaseRows: [], units: [{ ...school, id: "unit", designacao: school.sme, nome: school.name }], snapshot: changed });
    const special = rows.find(row => row.acao === programs[0].name)!;
    const { rerender } = render(<RecursosPDDEPanel programas={groupFinanceiroByProgram([], [special], 2026)} />);
    expect(screen.getByText("Pago")).toBeVisible();
    expect(screen.getByText("Crédito bancário localizado: 18/12/2026")).toBeVisible();
    const legacy = { ...special, credito_bancario_confirmado: undefined, data_credito_bancario: undefined, data_pagamento_sigef: undefined, data_liberacao_pddeinfo: undefined, ordem_bancaria_sigef: undefined };
    rerender(<RecursosPDDEPanel programas={groupFinanceiroByProgram([], [legacy], 2026)} />);
    expect(screen.getByText("Pago")).toBeVisible();
    expect(screen.getByText("17/12/2026")).toBeVisible();
    expect(screen.queryByText(/Crédito bancário localizado|Crédito bancário não confirmado|Pagamento SIGEF/)).not.toBeInTheDocument();
  });
});
