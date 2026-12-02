"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useBloquearScroll } from "@/lib/bloquearScroll";

/**
 * Janela por cima da página (fecha com Escape ou ao clicar fora). Usada para o formulário "Novo pedido".
 * Vai para o <body> por portal: dentro do painel da página ficava por baixo da barra de topo (contexto de empilhamento).
 */
export default function JanelaFormulario({ children, aoFechar, titulo }: { children: ReactNode; aoFechar: () => void; titulo: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  // false no servidor e na hidratação, true no browser: o portal só existe depois de montar.
  const montado = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useBloquearScroll(true);

  // Em ref: quem chama passa funções novas a cada render e o efeito abaixo não pode voltar a mexer no foco.
  const fechar = useRef(aoFechar);
  useEffect(() => {
    fechar.current = aoFechar;
  }, [aoFechar]);

  useEffect(() => {
    if (!montado) return;
    const anterior = document.activeElement as HTMLElement | null;
    caixa.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") return fechar.current();
      const raiz = caixa.current;
      const foco = document.activeElement;
      // Foco noutra camada (ex.: pré-visualização de anexo): essa trata do seu Tab.
      if (e.key !== "Tab" || !raiz || (foco !== document.body && !raiz.contains(foco))) return;
      const alvos = raiz.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (alvos.length === 0) return;
      const primeiro = alvos[0];
      const ultimo = alvos[alvos.length - 1];
      if (e.shiftKey && (foco === primeiro || foco === raiz || foco === document.body)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (foco === ultimo || foco === document.body)) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      if (anterior?.isConnected) anterior.focus();
    };
  }, [montado]);

  if (!montado) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex overflow-y-auto bg-black/40 p-3 sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}
    >
      <div ref={caixa} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} className="m-auto w-full max-w-xl focus:outline-none">
        {children}
      </div>
    </div>,
    document.body,
  );
}
