import { OptimizationItemDto } from '../optimization-item.dto';

// Contexto pre-calculado para la optimización (para no recalcular varias veces)

export interface OptimizationContext {
  budget: number;
  budgetInt: number;
  items: OptimizationItemDto[];
  minPrice: number;
  maxPrice: number;
  wEconomic: number; // peso relativo del componente económico
  wEnvironmental: number; // peso relativo del componente ambiental
  priceToInt: (p: number) => number;
}
