export interface ShoppingListItem {
  barcode: string;
  name: string;
  price: number;
  quantity: number;
  sustainabilityScore: number;
}

export interface ShoppingList {
  id?: string;
  name: string;
  budget: number | null;
  items: ShoppingListItem[];
}

export interface SavedShoppingList extends ShoppingList {
  id: string;
  name: string;
  createdAt: string;
}