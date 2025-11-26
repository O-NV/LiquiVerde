export type OptimizationMode = 'impact' | 'savings' | 'impact_and_savings';

export interface OptimizationItemRequest {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
  sustainabilityScore: number;
}

export interface OptimizationRequest {
  budget: number;
  weights: {
    mode: OptimizationMode;
  };
  items: OptimizationItemRequest[];
}

export interface OptimizationResultItemDto {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
  sustainabilityScore: number;
  selectedQuantity: number;
}

export interface OptimizationResultDto {
  budget: number;
  totalCost: number;
  totalCompositeScore: number;
  baselineCost: number;
  savingsAbsolute: number;
  savingsPercentage: number;
  baselineImpact: number;
  optimizedImpact: number;
  impactDelta: number;
  items: OptimizationResultItemDto[];
}
