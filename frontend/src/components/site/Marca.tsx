import { useTema } from "../../app/theme";
import { cn } from "../../lib/cn";

/** Altura em px por tamanho; a largura sai da proporção do arquivo. */
const ALTURAS = { sm: 40, md: 44, lg: 56 } as const;

/** 1560x535 nos dois arquivos de logo. */
const PROPORCAO = 1560 / 535;

/**
 * A logo do BuscaLED. São dois arquivos: o transparente serve no escuro, e o
 * de fundo escuro serve no claro — este já traz a placa impressa, por isso o
 * canto arredondado, senão vira um retângulo preto solto sobre a página.
 */
export function Marca({
  className,
  tamanho = "md",
  emFundoEscuro = false,
  compacto = false,
}: Readonly<{
  className?: string;
  tamanho?: "sm" | "md" | "lg";
  /** Para superfícies que já são escuras em qualquer tema, como o painel do login. */
  emFundoEscuro?: boolean;
  /** Caixa estreita, como a sidebar recolhida: só o símbolo cabe. */
  compacto?: boolean;
}>) {
  const { tema } = useTema();

  // A logo é 2,9x mais larga que alta e não entra em 48px. O quadrado do
  // favicon é o único recorte da marca que existe hoje — mesmo símbolo que
  // aparece na aba do navegador.
  if (compacto) {
    return (
      <img
        src="/favicon-48.png"
        alt="BuscaLED"
        width={32}
        height={32}
        className={cn("block shrink-0 rounded-[8px]", className)}
      />
    );
  }

  const altura = ALTURAS[tamanho];
  const largura = Math.round(altura * PROPORCAO);
  const transparente = emFundoEscuro || tema === "escuro";
  const arquivo = transparente
    ? "logo-buscaled-transparente"
    : "logo-buscaled-fundo-escuro";

  return (
    <picture
      className={cn(
        "inline-flex shrink-0",
        !transparente && "overflow-hidden rounded-[10px]",
        className
      )}
    >
      <source srcSet={`/logo/${arquivo}.webp`} type="image/webp" />
      <img
        src={`/logo/${arquivo}.png`}
        alt="BuscaLED"
        width={largura}
        height={altura}
        loading="eager"
        decoding="async"
        className="block"
      />
    </picture>
  );
}
