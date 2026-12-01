import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Tema = "claro" | "escuro";

interface Contexto {
  tema: Tema;
  definirTema: (tema: Tema) => void;
}

const ThemeContext = createContext<Contexto | null>(null);
const CHAVE = "buscaled:tema";

function prefereEscuro(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches === true
  );
}

/**
 * Sem escolha salva, a primeira visita abre no tema do sistema. Dali em diante
 * vale só o que a pessoa escolheu: não existe mais a opção de seguir o sistema,
 * então mudar o tema do computador no meio da sessão não mexe na tela.
 */
function inicial(): Tema {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo === "claro" || salvo === "escuro") {
      return salvo;
    }
  } catch {
    // Navegação privada ou storage bloqueado: cai no tema do sistema.
  }
  return prefereEscuro() ? "escuro" : "claro";
}

export function ThemeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [tema, setTema] = useState<Tema>(inicial);

  useEffect(() => {
    document.documentElement.dataset.theme = tema === "escuro" ? "dark" : "light";
  }, [tema]);

  const definirTema = useCallback((novo: Tema) => {
    setTema(novo);
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      // Preferência não persistida é aceitável; a sessão atual já trocou.
    }
  }, []);

  const valor = useMemo<Contexto>(() => ({ tema, definirTema }), [tema, definirTema]);

  return <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>;
}

export function useTema(): Contexto {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTema precisa estar dentro de <ThemeProvider>.");
  }
  return ctx;
}
