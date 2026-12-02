"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { api, mensagemDeErro, type Horario } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { duracao, fimAlmoco, periodos } from "@/lib/horario";
import { erro as erroCls, vidro } from "@/components/ui";
import { PageHeader } from "@/design-system/layout/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/design-system/data/Table";
import { TableHeaderCell } from "@/design-system/data/TableHeaderCell";

// A empresa trabalha de segunda a sexta; o fim de semana é folga.
const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const COLUNAS = ["Dia", "Entrada", "Saída", "Pausa de", "Até"];

const minutos = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

const iguais = (a: Horario, b: Horario) =>
  a.entrada === b.entrada && a.saida === b.saida && a.almoco_inicio === b.almoco_inicio && a.almoco_min === b.almoco_min;

function Conteudo() {
  const { user } = useAuth();
  const [dados, setDados] = useState<{ empresa: Horario; meu: Horario } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    api
      .getHorario()
      .then((r) => vivo && setDados(r))
      .catch((e) => vivo && setErro(mensagemDeErro(e)));
    return () => {
      vivo = false;
    };
  }, []);

  const meu = dados?.meu;
  const omissao = !!dados && iguais(dados.meu, dados.empresa);
  // Só há pausa quando o almoço parte a jornada em dois períodos.
  const partes = meu ? periodos(meu.entrada, meu.saida, meu.almoco_inicio, meu.almoco_min) : [];
  const total = partes.reduce((t, [de, ate]) => t + minutos(ate) - minutos(de), 0);
  const pausa = meu && meu.almoco_min > 0 ? [meu.almoco_inicio, fimAlmoco(meu.almoco_inicio, meu.almoco_min) ?? "—"] : ["—", "—"];
  const util = meu ? [meu.entrada, meu.saida, ...pausa] : [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Horário" description="O seu horário de trabalho" />
      {erro && (
        <p role="alert" className={erroCls}>
          {erro}
        </p>
      )}
      {!dados && !erro && <p className="text-sm text-texto-suave">A carregar o horário...</p>}
      {meu && (
        <section aria-labelledby="horario-titulo" className={`${vidro} flex flex-col gap-4 p-6`}>
          <div className="flex flex-col gap-2">
            <h2 id="horario-titulo" className="text-lg font-bold">
              {omissao ? "Horário por omissão" : "Horário próprio"}
            </h2>
            <p className="text-sm text-texto-suave">
              {omissao ? "Segue o horário da empresa." : "Definido para si, diferente do horário da empresa."} Só o administrador o pode mudar.
            </p>
            {user?.papel === "admin" && (
              <p className="text-sm">
                <Link href="/definicoes" className="underline underline-offset-2">
                  Alterar nas Definições
                </Link>
              </p>
            )}
          </div>
          <Table aria-labelledby="horario-titulo">
            <TableHead>
              <tr>
                {COLUNAS.map((c) => (
                  <TableHeaderCell key={c}>{c}</TableHeaderCell>
                ))}
                <TableHeaderCell numeric>Total</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {DIAS.map((dia, i) => {
                const folga = i > 4;
                return (
                  <TableRow key={dia}>
                    <TableCell className="text-text-1">{dia}</TableCell>
                    {util.map((valor, j) => (
                      <TableCell key={j} className="ds-tabular">
                        {folga ? "—" : valor}
                      </TableCell>
                    ))}
                    <TableCell numeric>
                      {folga ? "folga" : duracao(total)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}

export default function HorarioPage() {
  return (
    <AppShell>
      <Conteudo />
    </AppShell>
  );
}
