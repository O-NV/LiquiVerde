import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ShoppingList, ShoppingListItem, SavedShoppingList } from '../_models/list.model';
import { OptimizationResultDto } from '../_models/optimization.model';
import { ProductAggregatedDto } from '../_models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ListStateService {
  private readonly _currentList$ = new BehaviorSubject<ShoppingList>({
    name: '',
    budget: null,
    items: [],
  });

  private readonly _savedLists$ = new BehaviorSubject<SavedShoppingList[]>([]);

  /** Observable para la lista actual */
  currentList$ = this._currentList$.asObservable();

  /** Observable para listas guardadas */
  savedLists$ = this._savedLists$.asObservable();

  /** Snapshots internos */
  private get current(): ShoppingList {
    return this._currentList$.value;
  }

  private get savedLists(): SavedShoppingList[] {
    return this._savedLists$.value;
  }

  // ---------------- LISTA ACTUAL ----------------

  setName(name: string): void {
    this._currentList$.next({
      ...this.current,
      name: name || ' ',
    });
  }

  setBudget(budget: number | null): void {
    this._currentList$.next({
      ...this.current,
      budget,
    });
  }

addItemFromProduct(product: ProductAggregatedDto): void {
  if (!product) return;

  const existing = this.current.items.find(
    (i) => i.barcode === product.barcode,
  );

  const sustainabilityScore =
    product.sustainability?.score ?? 0;

  const price =
    product.prices?.length &&
    product.prices[0].price != null
      ? product.prices[0].price
      : 0;

  let items: ShoppingListItem[];

  if (existing) {
    // Si ya está, solo aumento la cantidad
    items = this.current.items.map((i) =>
      i.barcode === product.barcode
        ? { ...i, quantity: i.quantity + 1 }
        : i,
    );
  } else {
    // Si no está, lo agrego
    const newItem: ShoppingListItem = {
      barcode: product.barcode,
      name: product.name ?? 'Producto sin nombre',
      price,
      quantity: 1,
      sustainabilityScore,
    };

    items = [...this.current.items, newItem];
  }

  this._currentList$.next({
    ...this.current,
    items,
  });
}

  updateQuantity(barcode: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(barcode);
      return;
    }

    const items = this.current.items.map((i) =>
      i.barcode === barcode ? { ...i, quantity } : i,
    );

    this._currentList$.next({
      ...this.current,
      items,
    });
  }

  removeItem(barcode: string): void {
    const items = this.current.items.filter((i) => i.barcode !== barcode);
    this._currentList$.next({
      ...this.current,
      items,
    });
  }

  clearList(): void {
    this._currentList$.next({
      ...this.current,
      items: [],
    });
  }

  getTotalCost(list: ShoppingList = this.current): number {
    return list.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );
  }

  getAverageSustainability(list: ShoppingList = this.current): number {
    if (!list.items.length) return 0;
    const sum = list.items.reduce(
      (acc, item) => acc + item.sustainabilityScore,
      0,
    );
    return sum / list.items.length;
  }

  buildOptimizationRequest(
    mode: 'impact' | 'savings' | 'impact_and_savings' = 'impact_and_savings',
  ) {
    const list = this.current;
    const budget = list.budget ?? this.getTotalCost(list);

    return {
      budget,
      weights: {
        mode,
      },
      items: list.items.map((i) => ({
        barcode: i.barcode,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        sustainabilityScore: i.sustainabilityScore,
      })),
    };
  }

  // ---------------- LISTAS GUARDADAS ----------------

  /** Guardar la lista optimizada como una nueva lista guardada */
   saveCurrentList(): void {
    const base = this.current;

    const newList: SavedShoppingList = {
        id: this.generateId(),
        name: base.name || 'Lista sin nombre',
        budget: base.budget,
        items: base.items.map(i => ({ ...i })),
        createdAt: new Date().toISOString(),
    };

    this._savedLists$.next([...this.savedLists, newList]);
  }

  /** Cargar una lista guardada como lista actual */
  loadSavedList(id: string): void {
    const found = this.savedLists.find((l) => l.id === id);
    if (!found) {
      return;
    }

    const { name, budget, items } = found;

    this._currentList$.next({
      name,
      budget,
      items: items.map((i) => ({ ...i })), // copia defensiva
    });
  }

  /** Eliminar una lista guardada */
  deleteSavedList(id: string): void {
    this._savedLists$.next(this.savedLists.filter((l) => l.id !== id));
  }

  // ---------------- UTILS ----------------

  private generateId(): string {
    return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }
}
