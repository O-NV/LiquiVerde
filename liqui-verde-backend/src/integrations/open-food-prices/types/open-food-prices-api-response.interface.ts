export interface OpenFoodPricesItem {
  price: number;
  currency: string;
  date: string | null;
}

export interface OpenfoodPricesApiResponse {
  items: OpenFoodPricesItem[];
  page: number;
  pages: number;
  size: number;
  total: number;
}
