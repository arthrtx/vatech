export const tipos = { ferias: "Férias", ausencia: "Ausência", licenca: "Licença" } as const;
export const subtipos = {
  medica: "Médica",
  documentacao: "Documentação",
  falta_justificada: "Falta justificada",
} as const;
export const estados = { pendente: "Pendente", aprovado: "Aprovado", recusado: "Recusado", cancelado: "Cancelado" } as const;

/** "2026-12-01" para "01/12/2026". */
export const formatarData = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

export const papeis: Record<"admin" | "funcionario" | "estagiario", string> = {
  admin: "Administrador",
  funcionario: "Funcionário",
  estagiario: "Estagiário",
};

/** Nome do tipo personalizado, se houver; senão o papel por extenso. */
export const rotuloPapel = (u: { papel: keyof typeof papeis; tipo?: { nome: string } | null; tipo_nome?: string | null }) =>
  u.tipo?.nome ?? u.tipo_nome ?? papeis[u.papel];

/** Confirmação depois de criar um pedido: só os pendentes esperam aprovação. */
export const mensagemEnvio = (p?: { tipo: string; estado: string }) =>
  p?.estado !== "aprovado"
    ? "Pedido enviado. Fica pendente até ser aprovado."
    : p.tipo === "licenca"
      ? "Licença comunicada. Não precisa de aprovação."
      : "Marcado e já aprovado.";
