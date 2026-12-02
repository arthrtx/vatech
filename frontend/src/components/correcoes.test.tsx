import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import AnexosDoPedido from "./AnexosDoPedido";
import ConvitesAdmin from "./ConvitesAdmin";
import JanelaFormulario from "./JanelaFormulario";
import PedidoForm from "./PedidoForm";
import Seletor from "./Seletor";
import VistaFuncionario from "./VistaFuncionario";
import CampoData from "./CampoData";
import { api, type User } from "@/lib/api";
import { detetar } from "@/lib/notificacoes";

let eu: Partial<User> = {};
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: eu }) }));
vi.mock("./CampoAnexos", () => ({
  default: ({ onNovos }: { onNovos: (f: File[]) => void }) => (
    <button type="button" onClick={() => onNovos([new File(["a"], "a.txt")])}>
      Juntar ficheiro
    </button>
  ),
}));

beforeEach(() => {
  eu = { id: 1, papel: "funcionario", permissoes: ["pedir_ferias", "anexar_documentos"] };
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-02T12:00:00"));
  vi.spyOn(api, "limites").mockResolvedValue({
    limites: [{ tipo: "ferias", dias_ano: 22, dias_max: 25, transitados: 0, usados: 25, pontes: 1 }],
    prazo_ferias: "2026-04-30",
  });
  vi.spyOn(api, "pontes").mockResolvedValue([{ id: 1, nome: "Ponte", data_inicio: "2026-12-07", data_fim: "2026-12-07" }]);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const enviar = () => screen.getByRole("button", { name: "Submeter pedido" }) as HTMLButtonElement;

describe("PedidoForm", () => {
  it("o saldo gasto deste ano não bloqueia férias do ano seguinte", async () => {
    render(<PedidoForm dataInicial="2027-03-01" />);
    await waitFor(() => expect(api.limites).toHaveBeenCalled());
    await Promise.resolve();
    expect(enviar().disabled).toBe(false);
  });

  it("um dia de ponte já contado não conta outra vez", async () => {
    render(<PedidoForm dataInicial="2026-12-07" />);
    await screen.findByText(/dias úteis usados em 2026/);
    await waitFor(() => expect(enviar().disabled).toBe(false));
  });

  it("falha dos anexos chega a quem chamou como aviso", async () => {
    vi.spyOn(api, "criarPedido").mockResolvedValue({ data: { id: 3, estado: "aprovado" } as never });
    vi.spyOn(api, "enviarAnexos").mockRejectedValue(new Error("x"));
    const onCriado = vi.fn();
    render(<PedidoForm dataInicial="2027-03-01" onCriado={onCriado} />);
    fireEvent.click(screen.getByRole("button", { name: "Juntar ficheiro" }));
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    await waitFor(() => expect(onCriado).toHaveBeenCalled());
    expect(onCriado.mock.calls[0][0][0]).toMatch(/anexos não foram enviados/);
    expect(screen.getByRole("alert").textContent).not.toContain("Edite o pedido");
  });
});

describe("VistaFuncionario", () => {
  const ana = { id: 2, nome: "Ana", email: "a@x.pt", papel: "funcionario" } as User;

  it("sem permissões não pede nem mostra dados de outra pessoa", () => {
    eu = { id: 1, papel: "funcionario", permissoes: ["gerir_rh"] };
    const pedidos = vi.spyOn(api, "pedidos");
    const presencas = vi.spyOn(api, "presencas");
    render(<VistaFuncionario user={ana} onFechar={() => {}} />);
    expect(screen.queryByText("Últimos pedidos")).toBeNull();
    expect(screen.queryByText(/Presenças nos últimos/)).toBeNull();
    expect(pedidos).not.toHaveBeenCalled();
    expect(presencas).not.toHaveBeenCalled();
  });

  it("mostra as horas e conta dias, não períodos", async () => {
    eu = { id: 1, papel: "admin" };
    vi.spyOn(api, "pedidos").mockResolvedValue([]);
    const p = { user_id: 2, data: "2026-12-01", atrasada: false };
    vi.spyOn(api, "presencas").mockResolvedValue([
      { ...p, id: 1, entrada: "2026-12-01T09:00:00", saida: "2026-12-01T12:00:00" },
      { ...p, id: 2, entrada: "2026-12-01T13:00:00", saida: null },
    ]);
    render(<VistaFuncionario user={ana} onFechar={() => {}} />);
    expect(await screen.findByText("09:00 - 12:00")).toBeTruthy();
    expect(screen.getByText("(1 dia)")).toBeTruthy();
  });
});

describe("Anexos", () => {
  it("texto abre em iframe com sandbox; PDF não", async () => {
    vi.spyOn(api, "urlDoAnexo").mockResolvedValue("blob:t");
    URL.revokeObjectURL = vi.fn();
    render(
      <AnexosDoPedido
        pedidoId={1}
        anexos={[
          { id: 1, nome: "a.txt", mime: "text/html", tamanho: 1 },
          { id: 2, nome: "b.pdf", mime: "application/pdf", tamanho: 1 },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver a.txt" }));
    expect((await screen.findByTitle("a.txt")).getAttribute("sandbox")).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    fireEvent.click(screen.getByRole("button", { name: "Ver b.pdf" }));
    expect((await screen.findByTitle("b.pdf")).hasAttribute("sandbox")).toBe(false);
  });
});

describe("Escape dentro da janela do formulário", () => {
  it("fecha primeiro o seletor ou o calendário, não a janela", () => {
    const aoFechar = vi.fn();
    render(
      <JanelaFormulario titulo="J" aoFechar={aoFechar}>
        <Seletor id="s" valor="a" opcoes={[{ valor: "a", rotulo: "A" }]} onChange={() => {}} />
        <CampoData id="d" valor="" onChange={() => {}} />
      </JanelaFormulario>,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.keyDown(screen.getByRole("option"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Abrir calendário" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Escolher data" })).toBeNull();
    expect(aoFechar).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("dialog", { name: "J" }), { key: "Escape" });
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });
});

describe("Notificações", () => {
  const p = (id: number, user_id: number, estado: string) =>
    ({ id, user_id, estado, tipo: "ferias", data_inicio: "2027-01-04", data_fim: "2027-01-04" }) as never;

  it("quem aprova é avisado de pendentes novos e não toma pedidos de colegas como seus", () => {
    const r = detetar({ snapshot: { 1: "pendente" }, itens: [] }, [p(1, 9, "aprovado"), p(2, 9, "pendente")], {
      id: 1,
      papel: "funcionario",
      permissoes: ["aprovar_pedidos"],
    });
    expect(r.itens.map((n) => n.id)).toEqual(["2-novo"]);
  });
});

describe("Convites e texto do convite", () => {
  it("mostra o link para copiar e pede confirmação antes de revogar", async () => {
    const convite = { id: 1, nome: "Rui", email: "r@x.pt", papel: "funcionario" as const, expira_em: "2026-12-09", link: "https://x/convite/abc" };
    vi.spyOn(api, "getTipos").mockResolvedValue([]);
    vi.spyOn(api.convites, "listar").mockResolvedValue([convite]);
    vi.spyOn(api.convites, "reenviar").mockResolvedValue(convite);
    const revogar = vi.spyOn(api.convites, "revogar").mockResolvedValue(undefined);
    render(<ConvitesAdmin pendentes={[]} onDecidida={() => {}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Reenviar" }));
    expect(((await screen.findByLabelText("Link do convite")) as HTMLInputElement).value).toBe(convite.link);
    fireEvent.click(screen.getByRole("button", { name: "Revogar" }));
    expect(revogar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sim, revogar" }));
    expect(revogar).toHaveBeenCalledWith(1);
  });

  it("predefinido é derivado do texto que a API devolve", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ data: { texto: "Meu", predefinido: "Base" } }) }));
    expect((await api.textoConvite()).predefinido).toBe(false);
    vi.unstubAllGlobals();
  });
});
