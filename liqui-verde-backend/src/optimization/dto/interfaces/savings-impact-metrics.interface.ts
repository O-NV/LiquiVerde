// Métricas de comparación entre:
//  - escenario base (comprar todo lo que el usuario pidió)
//  - escenario optimizado (resultado de la mochila).
//
// baselineCost / baselineImpact  → escenario original
// optimizedCost / optimizedImpact → escenario optimizado
// savingsAbsolute / savingsPercentage → ahorro de dinero
// impactDelta → cambio de impacto de sostenibilidad

export interface SavingsImpactMetrics {
  baselineCost: number;
  optimizedCost: number;
  savingsAbsolute: number;
  savingsPercentage: number;
  baselineImpact: number;
  optimizedImpact: number;
  impactDelta: number;
}
