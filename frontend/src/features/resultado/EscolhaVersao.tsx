import { ChevronRight, Layers } from "lucide-react";
import { type LightingPosition, type VersaoDoVeiculo } from "../../api/compatibility";
import { ORDEM_POSICAO, ROTULO_POSICAO } from "../../lib/posicoes";
import { cn } from "../../lib/cn";

const SEM_A_POSICAO = "—";

function lampada(versao: VersaoDoVeiculo, position: LightingPosition): string {
  const encontrada = versao.positions.find((p) => p.position === position);
  return encontrada ? encontrada.socketCodes.join(" / ") : SEM_A_POSICAO;
}

/**
 * As posições em que as versões não batem: são elas que decidem a escolha.
 * Só entram as que mais de uma versão tem preenchida — célula vazia na planilha
 * é lacuna, não diferença entre os carros, e contá-la enchia o card de 11
 * lâmpadas quando o que separava as versões era uma só.
 */
function posicoesQueDiferem(versoes: VersaoDoVeiculo[]): LightingPosition[] {
  return ORDEM_POSICAO.filter((position) => {
    const preenchidas = versoes
      .map((v) => lampada(v, position))
      .filter((codigo) => codigo !== SEM_A_POSICAO);
    return new Set(preenchidas).size > 1;
  });
}

function faixaDeAnos({ yearStart, yearEnd }: VersaoDoVeiculo): string {
  // 9999 é como a matriz escreve "ainda em linha".
  return yearEnd >= 9999 ? `De ${yearStart} em diante` : `${yearStart} a ${yearEnd}`;
}

/**
 * Mais de uma versão do carro casou e elas têm faróis diferentes. Em vez de
 * juntar tudo numa lista só — que faria a pessoa comprar o LED errado — a tela
 * mostra as versões e deixa ela reconhecer a sua pela lâmpada que já está no
 * carro. O nome não serve sozinho: a matriz repete o mesmo nome.
 */
export function EscolhaVersao({
  versoes,
  aoEscolher,
}: Readonly<{
  versoes: VersaoDoVeiculo[];
  aoEscolher: (versao: VersaoDoVeiculo) => void;
}>) {
  const divergentes = posicoesQueDiferem(versoes);

  return (
    <section
      aria-labelledby="titulo-versoes"
      className="rounded-[var(--radius-md)] border border-line bg-surface p-5 sm:p-7"
    >
      <span
        aria-hidden
        className="grid size-12 place-items-center rounded-full bg-warning-bg text-warning"
      >
        <Layers className="size-6" />
      </span>

      <h2
        id="titulo-versoes"
        className="mt-4 text-xl font-bold tracking-[-0.02em] text-ink"
      >
        Esse carro teve {versoes.length} versões. Qual é a sua?
      </h2>
      <p className="mt-2 max-w-[62ch] text-[14.5px] leading-relaxed text-muted">
        Os faróis mudam de uma para outra. O código está escrito na lâmpada do
        seu carro.
      </p>

      <ul className="mt-5 flex flex-col gap-3">
        {versoes.map((versao) => (
          <li key={versao.id}>
            <button
              type="button"
              onClick={() => aoEscolher(versao)}
              className="group w-full rounded-[var(--radius-md)] border border-line bg-sunken p-4 text-left transition-colors duration-[var(--dur-fast)] hover:border-brand-400 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug text-ink">
                    {versao.model}
                  </p>
                  <p data-numeros className="mt-0.5 text-[13px] text-muted">
                    {faixaDeAnos(versao)}
                  </p>
                </div>
                <ChevronRight
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-subtle group-hover:text-brand-600"
                />
              </div>

              <dl className="mt-3 flex flex-wrap gap-2">
                {divergentes.map((position) => (
                  <div
                    key={position}
                    className={cn(
                      "rounded-[var(--radius-sm)] border px-2.5 py-1.5",
                      lampada(versao, position) === SEM_A_POSICAO
                        ? "border-line bg-surface"
                        : "border-brand-200 bg-brand-50"
                    )}
                  >
                    <dt className="text-[11.5px] uppercase tracking-wide text-muted">
                      {ROTULO_POSICAO[position]}
                    </dt>
                    <dd
                      data-numeros
                      className={cn(
                        "text-[14px] font-semibold",
                        lampada(versao, position) === SEM_A_POSICAO
                          ? "text-subtle"
                          : "text-brand-700"
                      )}
                    >
                      {lampada(versao, position)}
                    </dd>
                  </div>
                ))}
              </dl>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[13px] leading-relaxed text-subtle">
        Só as posições em que elas diferem — o resto é igual nas {versoes.length}.
      </p>
    </section>
  );
}
