import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ListaPedidos from "./ListaPedidos";
import CampoAnexos from "./CampoAnexos";
import type { Pedido } from "@/lib/api";

vi.mock("./SimulacaoLigacao", () => ({ default: () => null }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-02T12:00:00"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const anexo = { id: 5, nome: "a.pdf", mime: "application/pdf", tamanho: 10 };
const pedido = (p: Partial<Pedido>) =>
  ({ id: 1, user_id: 9, tipo: "licenca", estado: "aprovado", data_inicio: "2027-03-01", data_fim: "2027-03-01", anexos: [anexo], ...p }) as Pedido;
const apagar = () => screen.queryByRole("button", { name: "Apagar" });

describe("ListaPedidos: só mostra o que a API aceita", () => {
  it("pedidos de outra pessoa: sem Apagar em licença aprovada e sem abrir anexos", () => {
    render(<ListaPedidos pedidos={[pedido({})]} mostrarPessoa onApagar={vi.fn()} />);
    expect(apagar()).toBeNull();
    expect(screen.getByText("a.pdf")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ver a.pdf" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Descarregar a.pdf" })).toBeNull();
  });

  it("licença própria futura mantém Apagar e os anexos", () => {
    render(<ListaPedidos pedidos={[pedido({})]} onApagar={vi.fn()} />);
    expect(apagar()).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ver a.pdf" })).toBeTruthy();
  });

  it.each([
    ["2026-11-02", false],
    ["2026-12-02", false],
    ["2026-12-03", true],
  ])("férias aprovadas com início a %s: Apagar visível = %s", (data_inicio, visivel) => {
    render(<ListaPedidos pedidos={[pedido({ tipo: "ferias", data_inicio })]} onCancelar={vi.fn()} />);
    expect(!!apagar()).toBe(visivel);
  });
});

it("CampoAnexos sem onRemoverGuardado não mostra Remover", () => {
  render(<CampoAnexos novos={[]} onNovos={vi.fn()} guardados={[anexo]} />);
  expect(screen.queryByRole("button", { name: /Remover/ })).toBeNull();
});
