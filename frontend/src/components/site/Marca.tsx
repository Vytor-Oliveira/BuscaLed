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
}: Readonly<{
  className?: string;
  tamanho?: "sm" | "md" | "lg";
  /** Para superfícies que já são escuras em qualquer tema, como o painel do login. */
  emFundoEscuro?: boolean;
}>) {
  const { tema } = useTema();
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
