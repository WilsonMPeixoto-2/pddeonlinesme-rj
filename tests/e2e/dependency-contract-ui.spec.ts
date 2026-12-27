import { expect, test } from "@playwright/test";
import { installSupabaseMock, signInAsTestAdmin } from "./supabase-mock";

test("menu administrativo aceita teclado e devolve o foco ao fechar", async ({ page }) => {
  await installSupabaseMock(page);
  await signInAsTestAdmin(page);
  const trigger = page.getByRole("button", { name: "Abrir ferramentas administrativas" });
  await trigger.focus();
  await trigger.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Manual" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("role"))).toBe("menuitem");
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("role"))).toBe("menuitem");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("dialog cadastral mantém foco modal e Escape não grava", async ({ page }) => {
  await installSupabaseMock(page);
  await signInAsTestAdmin(page);
  await page.goto("/escolas/00000000-0000-4000-8000-000000000101");
  const trigger = page.getByRole("button", { name: "Editar dados cadastrais" }).first();
  let writes = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/rest/v1/rpc/update_unidade_cadastro_minima")) writes++;
  });
  await trigger.focus();
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  const focusable = dialog.locator('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])');
  await focusable.last().focus();
  await page.keyboard.press("Tab");
  await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await dialog.getByLabel("Nome completo").fill("Não salvar teste");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(writes).toBe(0);
  await expect(page.getByText("EM Alpha", { exact: true }).first()).toBeVisible();
});

test("select de status permite escolher e reabrir pelo teclado", async ({ page }) => {
  await installSupabaseMock(page);
  await signInAsTestAdmin(page);
  await page.goto("/escolas");
  const trigger = page.getByRole("combobox").filter({ hasText: "Todos" });
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await trigger.press("Enter");
  const complete = page.getByRole("option", { name: "Cadastro completo" });
  await expect(complete).toBeVisible();
  await expect(page.getByRole("option", { name: "Todos" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(complete).toBeFocused();
  await page.keyboard.press("Enter");
  const selected = page.getByRole("combobox").filter({ hasText: "Cadastro completo" });
  await expect(selected).toBeVisible();
  await selected.press("Enter");
  await expect(page.getByRole("option", { name: "Cadastro completo" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(selected).toBeFocused();
});
