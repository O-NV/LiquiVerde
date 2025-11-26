import { Injectable, BadRequestException } from '@nestjs/common';
import { OptimizationRequestDto } from './dto/optimization-request.dto';
import { OptimizationResultDto } from './dto/optimization-result.dto';
import { OptimizationItemDto } from './dto/optimization-item.dto';
import { OptimizationWeightMode } from 'src/shared/enums/optimization-weight-mode.enum';
import { OptimizationSelectedItemDto } from './dto/optimization-selected-item.dto';
import { InternalUnitItem } from './dto/interfaces/internal-unit-item.interface';
import { OptimizationContext } from './dto/interfaces/optimization-context.interface';
import { SavingsImpactMetrics } from './dto/interfaces/savings-impact-metrics.interface';

// flujo:
// 1) Validar request
// 2) Construir contexto (budget, pesos, min/max precio...)
// 3) Expandir ítems a unidades (modelo de mochila 0/1)
// 4) Resolver mochila 0/1 con programación dinámica
// 5) Reconstruir selección de unidades
// 6) Calcular métricas de ahorro e impacto y armar el resultado

@Injectable()
export class OptimizationService {
  optimize(request: OptimizationRequestDto): OptimizationResultDto {
    this.validateRequest(request);

    const ctx = this.buildContext(request);

    if (!ctx.items.length) {
      return this.emptyResult(ctx.budget);
    }

    const internalItems = this.buildInternalItems(ctx);
    if (!internalItems.length) {
      return this.emptyResult(ctx.budget);
    }

    const dp = this.solveKnapsackDP(internalItems, ctx.budgetInt);
    const selectedCounts = this.reconstructSelection(
      internalItems,
      dp,
      ctx.budgetInt,
      ctx.items.length,
    );

    return this.buildResult(ctx, selectedCounts);
  }

  // 1) Validar request

  private validateRequest(req: OptimizationRequestDto): void {
    if (!req) {
      throw new BadRequestException('Request de optimización inválida.');
    }

    if (req.budget === undefined || req.budget === null) {
      throw new BadRequestException('Debe indicar un budget.');
    }

    if (!Array.isArray(req.items) || req.items.length === 0) {
      throw new BadRequestException(
        'Debe enviar al menos un ítem para optimizar.',
      );
    }
  }

  // 2) Construir contexto
  // Normaliza presupuesto a enteros (budgetInt).
  //  - Calcula minPrice / maxPrice para normalizar el score económico.
  //  - Determina los pesos relativos wEconomic / wEnvironmental.
  private buildContext(request: OptimizationRequestDto): OptimizationContext {
    const budget = request.budget;

    if (budget <= 0 || !Number.isFinite(budget)) {
      throw new BadRequestException('El budget debe ser mayor que 0.');
    }

    const items: OptimizationItemDto[] = request.items ?? [];

    const priceToInt = (p: number): number => Math.max(0, Math.round(p * 100));
    const budgetInt = priceToInt(budget);

    const { wEconomic, wEnvironmental } = this.normalizeWeights(
      request.weights?.mode,
    );

    if (!items.length) {
      return {
        budget,
        budgetInt,
        items,
        minPrice: 0,
        maxPrice: 0,
        wEconomic,
        wEnvironmental,
        priceToInt,
      };
    }

    const minPrice = Math.min(...items.map((i) => i.price));
    const maxPrice = Math.max(...items.map((i) => i.price));

    return {
      budget,
      budgetInt,
      items,
      minPrice,
      maxPrice,
      wEconomic,
      wEnvironmental,
      priceToInt,
    };
  }

  private emptyResult(budget: number): OptimizationResultDto {
    return {
      budget,
      totalCost: 0,
      totalCompositeScore: 0,
      baselineCost: 0,
      savingsAbsolute: 0,
      savingsPercentage: 0,
      baselineImpact: 0,
      optimizedImpact: 0,
      impactDelta: 0,
      items: [],
    };
  }

  // Normaliza los pesos según el modo seleccionado
  // Modo -> pesos normalizados (wEconomic + wEnvironmental = 1).
  //
  // IMPACT_ONLY:
  //   - wEconomic = 0 -> se descarta el componente económico
  //   - wEnvironmental = 1 -> solo sostenibilidad (impacto)
  //
  // IMPACT_AND_SAVINGS:
  //   - wEconomic = 0.5, wEnvironmental = 0.5 -> mezcla ahorro + impacto.
  //
  private normalizeWeights(mode?: OptimizationWeightMode): {
    wEconomic: number;
    wEnvironmental: number;
  } {
    let econ: number;
    let env: number;

    switch (mode) {
      case OptimizationWeightMode.IMPACT_ONLY:
        econ = 0;
        env = 10;
        break;

      case OptimizationWeightMode.IMPACT_AND_SAVINGS:
      default:
        econ = 1;
        env = 1;
        break;
    }

    const sum = econ + env || 1; // por seguridad

    return {
      wEconomic: econ / sum,
      wEnvironmental: env / sum,
    };
  }

  //3) Expandir ítems a unidades (modelo de mochila 0/1)
  //
  // Expande cada producto en unidades independientes para modelar la mochila 0/1.
  //   // Ejemplo:
  //   - Producto A con quantity = 3 -> se crean 3 InternalUnitItem
  //
  // Para cada unidad:
  //   - weight = precio unitario en enteros.
  //   - value  = compositeValue(economicScore, environmentalScore).

  private buildInternalItems(ctx: OptimizationContext): InternalUnitItem[] {
    const internalItems: InternalUnitItem[] = [];
    let index = 0;

    for (const item of ctx.items) {
      const unitWeight = ctx.priceToInt(item.price);
      if (unitWeight <= 0) {
        index++;
        continue;
      }

      // Score económico: que tan barato es el producto dentro del rango [minPrice, maxPrice]
      const economicScore = this.computeEconomicScore(
        item.price,
        ctx.minPrice,
        ctx.maxPrice,
      );

      // Score ambiental: viene ya como sustainabilityScore normalizado [0, 1] o similar.
      const environmentalScore = item.sustainabilityScore ?? 0;

      // Valor compuesto = combinación lineal de ambos scores.
      const compositeValue = this.computeCompositeValue(
        economicScore,
        environmentalScore,
        ctx.wEconomic,
        ctx.wEnvironmental,
      );

      const quantity = Math.max(1, item.quantity ?? 1);

      // Modelo 0/1 -> cada unidad se expande como ítem independiente
      for (let q = 0; q < quantity; q++) {
        internalItems.push({
          originalIndex: index,
          weight: unitWeight,
          value: compositeValue,
        });
      }

      index++;
    }

    return internalItems;
  }

  //  Score económico en [0, 1]
  //
  //  Fórmula:
  //    - Si todos los precios son iguales -> 1 (no hay diferencia)
  //    - En caso contrario:
  //
  //      normalized = (price - minPrice) / (maxPrice - minPrice)
  //      economicScore = 1 - normalized
  //
  //  Interpretación:
  //    - economicScore = 1  → producto barato.
  //    - economicScore = 0  → producto caro.
  //
  private computeEconomicScore(
    price: number,
    minPrice: number,
    maxPrice: number,
  ): number {
    if (maxPrice === minPrice) return 1;
    return 1 - (price - minPrice) / (maxPrice - minPrice);
  }

  // Combina score económico y ambiental en un solo valor compuesto.
  //
  // Fórmula:
  //  composite = wEconomic * economicScore + wEnvironmental * environmentalScore
  private computeCompositeValue(
    economicScore: number,
    environmentalScore: number,
    wEconomic: number,
    wEnvironmental: number,
  ): number {
    return wEconomic * economicScore + wEnvironmental * environmentalScore;
  }

  // 4) Resolver mochila 0/1 con programación dinámica
  // dp[i][w] = mejor valor que se puede obtener usando
  // los primeros i ítems con presupuesto (peso máximo) w.
  private solveKnapsackDP(
    internalItems: InternalUnitItem[],
    budgetInt: number,
  ): number[][] {
    const n = internalItems.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () =>
      new Array<number>(budgetInt + 1).fill(0),
    );

    for (let i = 1; i <= n; i++) {
      const { weight, value } = internalItems[i - 1];

      for (let w = 0; w <= budgetInt; w++) {
        let best = dp[i - 1][w];

        if (weight <= w) {
          const withItem = value + dp[i - 1][w - weight];
          if (withItem > best) {
            best = withItem;
          }
        }

        dp[i][w] = best;
      }
    }

    return dp;
  }

  // 5) Reconstruir selección de unidades a partir de la matriz dp
  //
  // se recorre dp desde (n, budgetInt) hacia atrás
  //  Si:
  //   dp[i][w] !== dp[i - 1][w]
  //
  // el ítem i fue tomado en la solución óptima
  // se actualiza el contador del producto correspondiente.
  //
  private reconstructSelection(
    internalItems: InternalUnitItem[],
    dp: number[][],
    budgetInt: number,
    itemCount: number,
  ): number[] {
    let remainingBudget = budgetInt;
    const selectedCounts: number[] = new Array<number>(itemCount).fill(0);
    const n = internalItems.length;

    for (let i = n; i >= 1; i--) {
      if (dp[i][remainingBudget] !== dp[i - 1][remainingBudget]) {
        const { weight, originalIndex } = internalItems[i - 1];
        selectedCounts[originalIndex]++;
        remainingBudget -= weight;
      }
    }

    return selectedCounts;
  }

  // Construye el resultado de optimización:
  //  - Lista de ítems seleccionados con sus cantidades
  //  - Puntaje total compuesto (suma de compositeValue * cantidad)
  //  - Métricas de ahorro e impacto (baseline vs optimizado)
  private buildResult(
    ctx: OptimizationContext,
    selectedCounts: number[],
  ): OptimizationResultDto {
    const selectedItems: OptimizationSelectedItemDto[] = [];
    let totalCompositeScore = 0;

    const metrics = this.computeSavingsAndImpact(ctx, selectedCounts);

    for (let idx = 0; idx < ctx.items.length; idx++) {
      const count = selectedCounts[idx];
      if (!count) continue;

      const original = ctx.items[idx];

      const economicScore = this.computeEconomicScore(
        original.price,
        ctx.minPrice,
        ctx.maxPrice,
      );
      const environmentalScore = original.sustainabilityScore ?? 0;

      const composite = this.computeCompositeValue(
        economicScore,
        environmentalScore,
        ctx.wEconomic,
        ctx.wEnvironmental,
      );

      totalCompositeScore += composite * count;

      selectedItems.push({
        ...original,
        selectedQuantity: count,
      });
    }

    return {
      budget: ctx.budget,
      totalCost: metrics.optimizedCost,
      totalCompositeScore,
      baselineCost: metrics.baselineCost,
      savingsAbsolute: metrics.savingsAbsolute,
      savingsPercentage: metrics.savingsPercentage,
      baselineImpact: metrics.baselineImpact,
      optimizedImpact: metrics.optimizedImpact,
      impactDelta: metrics.impactDelta,
      items: selectedItems,
    };
  }

  // 6) Calcula las métricas de ahorro e impacto comparando
  //
  //  - Escenario base:
  //      * baselineCost  = costo de comprar todos los ítems con su quantity original.
  //      * baselineImpact = suma de sustainabilityScore * quantity original.
  //
  //  - Escenario optimizado:
  //      * optimizedCost  = costo de la combinación elegida por la mochila.
  //      * optimizedImpact = suma de sustainabilityScore * cantidad seleccionada.
  //
  // A partir de eso:
  //   - savingsAbsolute   = baselineCost - optimizedCost
  //   - savingsPercentage = savingsAbsolute / baselineCost (si baselineCost > 0)
  //   - impactDelta       = optimizedImpact - baselineImpact
  //
  // Esto permite ver simultáneamente cuánto se ahorra y cómo cambia la
  // sostenibilidad total de la lista
  private computeSavingsAndImpact(
    ctx: OptimizationContext,
    selectedCounts: number[],
  ): SavingsImpactMetrics {
    let baselineCostInt = 0;
    let baselineImpact = 0;

    for (const item of ctx.items) {
      const quantity = Math.max(1, item.quantity ?? 1);
      baselineCostInt += ctx.priceToInt(item.price * quantity);
      baselineImpact += (item.sustainabilityScore ?? 0) * quantity;
    }

    let optimizedCostInt = 0;
    let optimizedImpact = 0;

    for (let idx = 0; idx < ctx.items.length; idx++) {
      const count = selectedCounts[idx];
      if (!count) continue;

      const item = ctx.items[idx];
      optimizedCostInt += ctx.priceToInt(item.price * count);
      optimizedImpact += (item.sustainabilityScore ?? 0) * count;
    }

    const baselineCost = baselineCostInt / 100;
    const optimizedCost = optimizedCostInt / 100;
    const savingsAbsolute = baselineCost - optimizedCost;
    const savingsPercentage =
      baselineCost > 0 ? savingsAbsolute / baselineCost : 0;

    const impactDelta = optimizedImpact - baselineImpact;

    return {
      baselineCost,
      optimizedCost,
      savingsAbsolute,
      savingsPercentage,
      baselineImpact,
      optimizedImpact,
      impactDelta,
    };
  }
}
