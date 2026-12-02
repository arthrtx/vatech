"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, getToken, setUnauthorizedHandler, type User } from "./api";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  atualizarUser: (u: User) => void;
  /** Há token mas não foi possível confirmar a sessão (rede ou servidor em baixo). */
  semLigacao?: boolean;
  tentarDeNovo?: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [semLigacao, setSemLigacao] = useState(false);
  const [volta, setVolta] = useState(0);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      router.replace("/login");
    });
    return () => setUnauthorizedHandler(null);
  }, [router]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      if (!getToken()) {
        if (vivo) setLoading(false);
        return;
      }
      try {
        const u = await api.me();
        if (vivo) setUser(u);
      } catch (e) {
        // 401 ja tratado pelo cliente; o resto não invalida o token.
        if (vivo && !(e instanceof ApiError && e.status === 401)) setSemLigacao(true);
      } finally {
        if (vivo) setLoading(false);
      }
    })();
    return () => {
      vivo = false;
    };
  }, [volta]);

  const tentarDeNovo = useCallback(() => {
    setSemLigacao(false);
    setLoading(true);
    setVolta((v) => v + 1);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setUser(await api.login(email, password));
    setSemLigacao(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // token ja invalido: sai na mesma
    }
    setUser(null);
    router.replace("/login");
  }, [router]);

  const atualizarUser = useCallback((u: User) => setUser(u), []);

  const value = useMemo(
    () => ({ user, loading, login, logout, atualizarUser, semLigacao, tentarDeNovo }),
    [user, loading, login, logout, atualizarUser, semLigacao, tentarDeNovo],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth fora do AuthProvider");
  return c;
}
