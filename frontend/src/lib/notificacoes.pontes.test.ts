import { describe, expect, it } from "vitest";
import { detetarPontes, type EstadoNotificacoes } from "./notificacoes";

const vazio: EstadoNotificacoes = { snapshot: null, itens: [] };
const ponte = { id: 1, nome: "Natal", data_inicio: "2026-12-24", data_fim: "2026-12-24" };
const ler = (e: EstadoNotificacoes, papel: "admin" | "funcionario" | "estagiario", hoje = "2026-12-02") =>
  detetarPontes(e, [ponte], { papel }, hoje);

describe("avisos de pontes", () => {
  it("avisa funcionários e estagiários, mesmo na primeira leitura", () => {
    expect(ler(vazio, "funcionario").itens[0].texto).toBe("Ponte marcada: Natal (24/12). Os dias úteis contam nas suas férias.");
    expect(ler(vazio, "estagiario").itens[0].texto).toBe("Ponte marcada: Natal (24/12)");
  });
  it("não avisa o admin nem de pontes já passadas", () => {
    expect(ler(vazio, "admin").itens).toHaveLength(0);
    expect(ler(vazio, "funcionario", "2027-01-01").itens).toHaveLength(0);
  });
  it("não repete o aviso, mesmo depois de limpar o histórico", () => {
    const primeiro = ler(vazio, "funcionario");
    expect(ler(primeiro, "funcionario").itens).toHaveLength(1);
    expect(ler({ ...primeiro, itens: [] }, "funcionario").itens).toHaveLength(0);
  });
});
