import { Moon, Sun } from "lucide-react";
import { useTema, type Tema } from "../../app/theme";
import { cn } from "../../lib/cn";

const OPCOES: { valor: Tema; rotulo: string; Icone: typeof Sun }[] = [
  { valor: "claro", rotulo: "Tema claro", Icone: Sun },
  { valor: "escuro", rotulo: "Tema escuro", Icone: Moon },
];

/**
 * Dois estados explícitos em vez de um botão que alterna sozinho: assim o que
 * está valendo aparece na tela, em vez de depender de o usuário adivinhar.
 */
export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  const { tema, definirTema } = useTema();

  return (
    <div
      role="radiogroup"
      aria-label="Tema da interface"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5",
        className
      )}
    >
      {OPCOES.map(({ valor, rotulo, Icone }) => {
        const ativo = tema === valor;
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            aria-label={rotulo}
            title={rotulo}
            onClick={() => definirTema(valor)}
            className={cn(
              "grid size-7 place-items-center rounded-full transition-colors duration-[var(--dur-fast)]",
              ativo ? "bg-brand-600 text-on-brand dark:text-[#07111c]" : "text-subtle hover:text-ink"
            )}
          >
            <Icone aria-hidden className="size-3.5" />
          </button>
        );
      })}
    </div>
  );
}
