export interface SustainabilityScoringInput {
  ecoScore?: string | null;
  nutriScore?: string | null;
  novaGroup?: number | null;
}

export interface SustainabilityScoringResult {
  score: number | null; // 0–1
}
