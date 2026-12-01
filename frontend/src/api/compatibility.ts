import { ApiError, api } from "./client";

export type LightingPosition =
  | "FAROL_BAIXO"
  | "FAROL_ALTO"
  | "NEBLINA"
  | "LANTERNA_DIANTEIRA"
  | "PISCA_DIANTEIRO"
  | "PISCA_LATERAL"
  | "LANTERNA_TRASEIRA"
  | "PISCA_TRASEIRO"
  | "LUZ_FREIO"
  | "RE"
  | "TETO"
  | "PLACA"
  | "DRL";

export interface CompatibleLed {
  ledModelId: string;
  sku: string;
  name: string;
  socketCode: string;
  imageUrl: string | null;
  /** Centavos. Preço de venda sugerido; o custo interno nunca vem aqui. */
  priceCents: number | null;
  /** 2 = o kit já traz o par; 1 = unidade avulsa (torpedo). */
  unitsPerKit: number;
  inStock: boolean;
}

export interface PositionCompatibility {
  position: LightingPosition;
  socketCodes: string[];
  models: CompatibleLed[];
}

export const ROTULO_POSICAO: Record<LightingPosition, string> = {
  FAROL_BAIXO: "Farol baixo",
  FAROL_ALTO: "Farol alto",
  NEBLINA: "Neblina",
  LANTERNA_DIANTEIRA: "Lanterna dianteira",
  PISCA_DIANTEIRO: "Pisca dianteiro",
  PISCA_LATERAL: "Pisca lateral",
  LANTERNA_TRASEIRA: "Lanterna traseira",
  PISCA_TRASEIRO: "Pisca traseiro",
  LUZ_FREIO: "Luz de freio",
  RE: "Luz de ré",
  TETO: "Teto",
  PLACA: "Luz da placa",
  DRL: "DRL (luz diurna)",
};

export interface VehicleModelOption {
  model: string;
  yearStart: number;
  yearEnd: number;
}

export function listarMarcas(): Promise<{ makes: string[] }> {
  return api<{ makes: string[] }>("/compatibility/makes");
}

export function listarModelos(make: string): Promise<{ models: VehicleModelOption[] }> {
  return api<{ models: VehicleModelOption[] }>("/compatibility/models", { query: { make } });
}

/**
 * Uma das versoes que o carro informado pode ser. A matriz repete o mesmo nome
 * em faixas de ano diferentes, entao o que separa uma da outra e a lampada de
 * cada posicao — por isso ela vem junto.
 */
export interface VersaoDoVeiculo {
  id: string;
  model: string;
  yearStart: number;
  yearEnd: number;
  positions: { position: LightingPosition; socketCodes: string[] }[];
}

/** As versoes que o 409 trouxe, ou null se o erro foi outro. */
export function versoesDoErro(erro: unknown): VersaoDoVeiculo[] | null {
  if (!(erro instanceof ApiError) || erro.status !== 409) {
    return null;
  }
  const corpo = erro.body as { candidates?: unknown } | null;
  const versoes = corpo?.candidates;
  return Array.isArray(versoes) && versoes.length > 0 ? (versoes as VersaoDoVeiculo[]) : null;
}

export function buscarCompatibilidade(
  make: string,
  model: string,
  year: number,
  modelId?: string
): Promise<{ positions: PositionCompatibility[] }> {
  return api<{ positions: PositionCompatibility[] }>("/compatibility", {
    query: { make, model, year, modelId },
  });
}
