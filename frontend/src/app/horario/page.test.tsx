import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { periodos } from "@/lib/horario";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: 2, nome: "Ana", papel: "funcionario" } }) }));
vi.mock("@/components/AppShell", () => ({ default: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
const getHorario = vi.fn();
vi.mock("@/lib/api", async (orig) => ({
  ...(await orig<typeof import("@/lib/api")>()),
  api: { getHorario: () => getHorario() },
}));

import HorarioPage from "./page";

const EMPRESA = { entrada: "09:00", saida: "18:00", almoco_inicio: "13:00", almoco_min: 60 };
afterEach(cleanup);

describe("Página Horário", () => {
  it("mostra o horário da empresa por defeito", async () => {
    getHorario.mockResolvedValue({ empresa: EMPRESA, meu: EMPRESA });
    render(<HorarioPage />);
    expect(await screen.findByText("Horário por omissão")).toBeTruthy();
    expect(screen.getAllByText("09:00")).toHaveLength(5);
    expect(screen.getAllByText("folga")).toHaveLength(2);
  });

  it("mostra o horário personalizado quando o admin o alterou", async () => {
    getHorario.mockResolvedValue({ empresa: EMPRESA, meu: { ...EMPRESA, entrada: "10:00" } });
    render(<HorarioPage />);
    expect(await screen.findByText("Horário próprio")).toBeTruthy();
    expect(screen.getAllByText("10:00")).toHaveLength(5);
    expect(screen.getAllByText("folga")).toHaveLength(2);
  });
});

describe("periodos", () => {
  it("parte a jornada pelo almoço", () => {
    expect(periodos("09:00", "18:00", "13:00", 60)).toEqual([["09:00", "13:00"], ["14:00", "18:00"]]);
  });
  it("sem almoço, ou almoço fora da jornada, não inventa períodos", () => {
    expect(periodos("09:00", "18:00", "13:00", 0)).toEqual([["09:00", "18:00"]]);
    expect(periodos("14:00", "18:00", "12:00", 60)).toEqual([["14:00", "18:00"]]);
    expect(periodos("08:00", "12:00", "12:00", 60)).toEqual([["08:00", "12:00"]]);
  });
});
