export interface ProductAggregatedDto {
  barcode: string;
  name: string | null;
  brand: string | null;
  imageUrl: string | null;
  nutrition: {
    nutriScore: string | null;
    novaGroup: number | null;
  };
  sustainability: {
    ecoScore: string | null;
    ecoScoreScore: number | null;
    packagingRecyclable: boolean | null;
    score: number | null;
  };
  prices: Array<{
    price: number | null;
    currency: string;
    date?: string;
  }>;
  warnings?: string[];
}
