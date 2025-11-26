import { Injectable, NotFoundException } from '@nestjs/common';
import { OpenFoodFactsService } from '../integrations/open-food-facts/open-food-facts.service';
import { OpenFoodPricesService } from 'src/integrations/open-food-prices/open-food-prices.service';
import type { ProductAggregatedDto } from './dto/product-aggregated.dto';
import type { OpenFoodPricesItem } from 'src/integrations/open-food-prices/types/open-food-prices-api-response.interface';
import { SustainabilityService } from 'src/sustainability/sustainability.service';
import { SustainabilityScoringResult } from 'src/sustainability/dto/sustainability-scores.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly offService: OpenFoodFactsService,
    private readonly pricesService: OpenFoodPricesService,
    private readonly sustainabilityScoring: SustainabilityService,
  ) {}

  //
  // Obtiene un producto por código de barras.
  //
  // Fuentes:
  //  - Open Food Facts -> ficha de producto (nombre, marca, imagen, NutriScore, EcoScore, NOVA)
  //  - Open Food Prices -> precios históricos del producto
  //  - SustainabilityService -> cálculo de un score agregado de sostenibilidad
  //
  // Comportamiento:
  //  - Si existe al menos ficha o precios -> devuelve un ProductAggregatedDto.
  //  - Si no existe ninguna información -> NotFoundException.
  //  - Tolera campos faltantes (ecoScore, precios, NOVA, etc.) y agrega advertencias en "warnings".
  async getProductByBarcode(barcode: string): Promise<ProductAggregatedDto> {
    const { product, prices } = await this.fetchProductData(barcode);

    this.ensureAnyData(product, prices, barcode);

    const hasProduct = !!product;

    // Normalización
    const p = product ?? {};
    const priceList: OpenFoodPricesItem[] = prices ?? [];
    const latestPrice = this.getLatestPrice(priceList); // Se considera solo el precio más reciente

    const {
      ecoScore,
      ecoScoreScore,
      nutriScore,
      novaGroup,
      rawEcoScore,
      packagingRecyclable,
    } = this.normalizeScores(p);

    // Cálculo de scoring de sostenibilidad
    // Aquí se combinan ecoScore, nutriScore y NOVA (lógica inventada)
    const scoring = this.sustainabilityScoring.calculate({
      ecoScore,
      nutriScore,
      novaGroup,
    });

    // Construcción de advertencias
    const warnings = this.buildWarnings({
      latestPrice,
      rawEcoScore,
      ecoScore,
      hasProduct,
      barcode,
    });

    return this.buildProductDto({
      barcode,
      p,
      latestPrice,
      ecoScore,
      ecoScoreScore,
      nutriScore,
      novaGroup,
      packagingRecyclable,
      warnings,
      scoring,
    });
  }

  // recupera ficha y precios en paralelo
  private async fetchProductData(barcode: string): Promise<{
    product: Record<string, any> | null;
    prices: OpenFoodPricesItem[] | null;
  }> {
    const [product, prices] = await Promise.all([
      this.offService.getProductByBarcode(barcode) as Promise<Record<
        string,
        any
      > | null>,
      this.pricesService.getPricesByBarcode(barcode),
    ]);

    return { product, prices };
  }

  // verifica que haya al menos ficha o precios
  // Si no hay nada, lanza una NotFoundException para el código de barras solicitado
  private ensureAnyData(
    product: Record<string, any> | null,
    prices: OpenFoodPricesItem[] | null,
    barcode: string,
  ): void {
    if (!product && (!prices || prices.length === 0)) {
      throw new NotFoundException(
        `No se encontró información para el código de barras ${barcode}`,
      );
    }
  }

  // Normaliza los scores y valores relevantes del producto
  // Campos procesados:
  //   - ecoScore (letra: a, b, c, d, e) -> se descartan valores "unknown" / "not-applicable"
  //   - ecoScoreScore (numérico 0–100) -> se valida que sea number
  //   - nutriScore (letra: a, b, c, d, e) -> mismo criterio de filtrado
  //   - novaGroup (1–4) -> se valida que sea número > 0
  //   - packagingRecyclable (boolean) -> deducido a partir de ecoscore_data.adjustments.packaging
  private normalizeScores(p: Record<string, any>): {
    ecoScore: string | null;
    ecoScoreScore: number | null;
    nutriScore: string | null;
    novaGroup: number | null;
    rawEcoScore: string | null;
    packagingRecyclable: boolean | null;
  } {
    const rawEcoScore =
      typeof p.ecoscore_grade === 'string'
        ? p.ecoscore_grade.toLowerCase()
        : null;

    const ecoScore =
      rawEcoScore && !['unknown', 'not-applicable', ''].includes(rawEcoScore)
        ? rawEcoScore
        : null;

    const ecoScoreScore =
      typeof p.ecoscore_score === 'number' ? p.ecoscore_score : null;

    const rawNutriScore =
      typeof p.nutriscore_grade === 'string'
        ? p.nutriscore_grade.toLowerCase()
        : null;

    const nutriScore =
      rawNutriScore &&
      !['unknown', 'not-applicable', ''].includes(rawNutriScore)
        ? rawNutriScore
        : null;

    // NOVA: grupo de procesamiento (1 = no procesado, 4 = ultra-procesado).
    const novaGroup =
      typeof p.nova_group === 'number' && p.nova_group > 0
        ? p.nova_group
        : null;

    // Reciclabilidad del packaging (deducido de ecoscore_data)
    // Interpretación:
    // - 0   -> no hay materiales no reciclables / no biodegradables -> asumimos packagingRecyclable = true
    // - > 0 -> existe algún material no reciclable / no biodegradable -> packagingRecyclable = false
    // - null/undefined -> no se puede determinar -> packagingRecyclable = null
    const ecoscoreData =
      p.ecoscore_data && typeof p.ecoscore_data === 'object'
        ? (p.ecoscore_data as { adjustments?: { packaging?: unknown } })
        : null;
    const packagingAdjustments: unknown = ecoscoreData?.adjustments?.packaging;
    let packagingRecyclable: boolean | null = null;

    if (
      packagingAdjustments &&
      typeof packagingAdjustments === 'object' &&
      'non_recyclable_and_non_biodegradable_materials' in
        packagingAdjustments &&
      typeof packagingAdjustments[
        'non_recyclable_and_non_biodegradable_materials'
      ] === 'number'
    ) {
      packagingRecyclable =
        packagingAdjustments[
          'non_recyclable_and_non_biodegradable_materials'
        ] === 0;
    }

    return {
      ecoScore,
      ecoScoreScore,
      nutriScore,
      novaGroup,
      rawEcoScore,
      packagingRecyclable,
    };
  }

  //  - Solo hay precios pero no ficha de producto
  //  - No se encontraron precios
  //  - ecoScore faltante o declarado como "unknown"
  private buildWarnings(params: {
    latestPrice: OpenFoodPricesItem | null;
    rawEcoScore: string | null;
    ecoScore: string | null;
    hasProduct: boolean;
    barcode: string;
  }): string[] | undefined {
    const { latestPrice, rawEcoScore, ecoScore, hasProduct, barcode } = params;
    const warnings: string[] = [];

    if (!hasProduct && latestPrice) {
      warnings.push(
        `No se encontró ficha de producto para el código de barras ${barcode}; solo se recuperó información de precios.`,
      );
    }

    if (!latestPrice) {
      warnings.push('No se encontraron precios para este producto.');
    }

    if (!ecoScore) {
      if (rawEcoScore === 'unknown') {
        warnings.push(
          'La API indica que el ecoScore (sostenibilidad) de este producto es desconocido.',
        );
      } else {
        warnings.push(
          'No se encontró información de ecoScore (sostenibilidad) para este producto.',
        );
      }
    }

    return warnings.length ? warnings : undefined;
  }

  // Construye el resultado DTO del producto agregado
  private buildProductDto(params: {
    barcode: string;
    p: Record<string, any>;
    latestPrice: OpenFoodPricesItem | null;
    ecoScore: string | null;
    ecoScoreScore: number | null;
    nutriScore: string | null;
    novaGroup: number | null;
    packagingRecyclable: boolean | null;
    scoring: SustainabilityScoringResult;
    warnings?: string[];
  }): ProductAggregatedDto {
    const {
      barcode,
      p,
      latestPrice,
      ecoScore,
      ecoScoreScore,
      nutriScore,
      novaGroup,
      packagingRecyclable,
      scoring,
      warnings,
    } = params;

    return {
      barcode,
      name: (p.product_name as string | undefined) ?? null,
      brand: (p.brands as string | undefined) ?? null,
      imageUrl: (p.image_url as string | undefined) ?? null,
      nutrition: {
        nutriScore,
        novaGroup,
      },
      sustainability: {
        ecoScore,
        ecoScoreScore,
        packagingRecyclable,
        score: scoring.score,
      },
      prices: latestPrice
        ? [
            {
              price: latestPrice.price,
              currency: latestPrice.currency,
              date: latestPrice.date ?? undefined,
            },
          ]
        : [],
      warnings,
    };
  }

  // Obtiene el precio más reciente de una lista de precios históricos
  private getLatestPrice(
    prices: OpenFoodPricesItem[],
  ): OpenFoodPricesItem | null {
    if (!prices.length) {
      return null;
    }

    return prices.reduce<OpenFoodPricesItem>((latest, current) => {
      if (!latest.date) {
        return current;
      }
      if (!current.date) {
        return latest;
      }

      return new Date(current.date) > new Date(latest.date) ? current : latest;
    }, prices[0]);
  }
}
