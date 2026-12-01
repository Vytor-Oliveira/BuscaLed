import { PrismaClient } from "@prisma/client";
import { resolveCanonicalMake } from "../services/compatibility/brand-alias";
import { matchModelCandidates } from "../services/compatibility/model-match";
import {
  CompatibilityRepository,
  CompatibleLed,
  VehicleFittingRecord,
  VehicleInfo,
  VehicleModelCandidate,
  VehicleModelOption,
} from "../services/compatibility/types";

export class PrismaCompatibilityRepository implements CompatibilityRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findVehicleModelCandidates(vehicle: VehicleInfo): Promise<VehicleModelCandidate[]> {
    // Carrega a marca inteira: os modelos de outros anos não são candidatos,
    // mas são o que impede o match por início de token de casar errado.
    const sameMake = await this.prisma.vehicleModel.findMany({
      where: { make: resolveCanonicalMake(vehicle.make) },
      select: { id: true, model: true, yearStart: true, yearEnd: true },
    });

    const sameYear = sameMake.filter(
      (row) => row.yearStart <= vehicle.year && row.yearEnd >= vehicle.year
    );

    return matchModelCandidates(vehicle.model, sameYear, sameMake.map((row) => row.model));
  }

  findVehicleModelById(id: string): Promise<VehicleModelCandidate | null> {
    return this.prisma.vehicleModel.findUnique({
      where: { id },
      select: { id: true, model: true, yearStart: true, yearEnd: true },
    });
  }

  async listMakes(): Promise<string[]> {
    const marcas = await this.prisma.vehicleModel.findMany({
      distinct: ["make"],
      select: { make: true },
      orderBy: { make: "asc" },
    });
    return marcas.map((m) => m.make);
  }

  async listModelsByMake(make: string): Promise<VehicleModelOption[]> {
    // Um mesmo nome de modelo aparece em varias faixas de ano; cada faixa e
    // uma opcao propria, porque o ano decide qual encaixe vale.
    return this.prisma.vehicleModel.findMany({
      where: { make },
      select: { model: true, yearStart: true, yearEnd: true },
      orderBy: [{ model: "asc" }, { yearStart: "asc" }],
    });
  }

  async findFittings(vehicleModelId: string): Promise<VehicleFittingRecord[]> {
    const fittings = await this.prisma.vehicleFitting.findMany({
      where: { vehicleModelId },
      select: { position: true, socketCode: true },
    });

    return fittings.map((fitting) => ({
      position: fitting.position as VehicleFittingRecord["position"],
      socketCode: fitting.socketCode,
    }));
  }

  async findLedModelsBySocketCodes(socketCodes: string[]): Promise<CompatibleLed[]> {
    // `select` explicito em vez de trazer a linha inteira: esta rota e publica,
    // e o custo interno (costCents) nao pode sair daqui nem por descuido de um
    // spread futuro.
    const models = await this.prisma.ledModel.findMany({
      where: { socketCode: { in: socketCodes } },
      select: {
        id: true,
        sku: true,
        name: true,
        socketCode: true,
        imageUrl: true,
        priceCents: true,
        unitsPerKit: true,
        stockQty: true,
      },
    });

    return models.map((model) => ({
      ledModelId: model.id,
      sku: model.sku,
      name: model.name,
      socketCode: model.socketCode,
      imageUrl: model.imageUrl,
      priceCents: model.priceCents,
      unitsPerKit: model.unitsPerKit,
      inStock: model.stockQty > 0,
    }));
  }
}
