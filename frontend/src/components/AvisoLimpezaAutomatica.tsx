/** Avisa que os dados antigos são apagados sozinhos (o servidor corre `historico:limpar` todos os dias). */
export default function AvisoLimpezaAutomatica({ o }: { o: "historico" | "pedidos" }) {
  return (
    <p className="text-sm text-texto-suave" data-testid="aviso-limpeza">
      {o === "historico"
        ? "Limpeza automática: os registos do histórico com mais de 6 meses são apagados todos os dias."
        : "Limpeza automática: os pedidos terminados há mais de 6 meses são apagados. Ficam as férias aprovadas do ano em curso e do anterior, por contarem para o saldo."}
    </p>
  );
}
