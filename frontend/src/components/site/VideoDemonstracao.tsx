import { useState } from "react";

const VIDEO_ID = "TmlKTOIXoKI";

/**
 * O player do YouTube só é criado no clique. O embed normal carrega os scripts
 * do Google assim que a página abre, e plantar rastreador de terceiros na home
 * contradiz a promessa de não guardar dado de quem usa (RN02). Até o clique a
 * pessoa vê só a capa, servida pelo nosso próprio domínio.
 */
export function VideoDemonstracao() {
  const [tocando, setTocando] = useState(false);

  if (tocando) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
        title="BuscaLED — qual LED serve no seu carro"
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="mt-8 aspect-video w-full rounded-[var(--radius-lg)] border border-line bg-sunken"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTocando(true)}
      aria-label="Assistir ao vídeo: BuscaLED, qual LED serve no seu carro"
      className="group relative mt-8 block aspect-video w-full overflow-hidden rounded-[var(--radius-lg)] border border-line bg-sunken"
    >
      <img
        src="/buscaled-capa.webp"
        alt=""
        className="size-full object-cover"
        width={1920}
        height={1080}
      />
      <span
        aria-hidden
        className="absolute inset-0 grid place-items-center bg-black/20 transition-colors group-hover:bg-black/10"
      >
        <span className="grid size-16 place-items-center rounded-full bg-brand-600 shadow-lg transition-transform group-hover:scale-105 sm:size-20">
          {/* Triângulo deslocado 2px à direita: centrado pelo retângulo, um play
              parece torto para a esquerda. */}
          <svg viewBox="0 0 24 24" className="ml-[2px] size-7 fill-on-brand sm:size-8">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
