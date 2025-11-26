import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { ListStateService } from '../../_services/list-state.service';
import { LiquiVerdeService } from '../../_services/liqui-verde.service';
import { RestResponse } from '../config/rest-response';
import { OptimizationResultDto } from '../../_models/optimization.model';
import { ListOptimizedComponent } from '../list-optimized/list-optimized.component';
import { ShoppingList } from '../../_models/list.model';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatCardModule,
    ListOptimizedComponent,
],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css'],
})
export class ListComponent {
  list: ShoppingList | null = null;
  totalCost = 0;
  avgSustainability = 0;
  optimizedResult: OptimizationResultDto | null = null;
  isOptimizing = false;
  optimizeError: string | null = null;
  lastOptimizationMode: 'impact' | 'impact_and_savings' = 'impact_and_savings';
  nameTouched = false;
  budgetTouched = false;

  constructor(
    private readonly listState: ListStateService,
    private readonly liquiVerdeService: LiquiVerdeService
  ) {
    this.listState.currentList$.subscribe((list) => {
      this.list = list;
      this.totalCost = this.listState.getTotalCost(list);
      this.avgSustainability = this.listState.getAverageSustainability(list);
    });
  }

  get budgetExceeded(): boolean {
    return !!this.list?.budget && this.totalCost > this.list.budget;
  }

  get budgetDiff(): number {
    if (!this.list?.budget) return 0;
    return this.totalCost - this.list.budget;
  }

  get isNameValid(): boolean {
    return !!this.list?.name?.trim();
  }

  get isBudgetValid(): boolean {
    return this.list?.budget != null && this.list?.budget > 0;
  }


  onNameChange(name: string) {
    this.nameTouched = true;
    this.listState.setName(name);
  }

  onBudgetChange(value: string) {
    this.budgetTouched = true;
    const parsed = value ? Number(value) : null;
    this.listState.setBudget(Number.isNaN(parsed) ? null : parsed);
  }


  decreaseQuantity(barcode: string, current: number) {
    this.listState.updateQuantity(barcode, current - 1);
  }

  increaseQuantity(barcode: string, current: number) {
    this.listState.updateQuantity(barcode, current + 1);
  }

  removeItem(barcode: string) {
    this.listState.removeItem(barcode);
  }

// Optimizar lista
  optimize(mode: 'impact' | 'impact_and_savings') {
    // marcar campos como tocados para que se vean los mensajes debajo
    this.nameTouched = true;
    this.budgetTouched = true;
    this.optimizeError = null;

    // validaciones antes de llamar al backend
    if (!this.isNameValid || !this.isBudgetValid) {
      this.optimizeError = 'Debes ingresar un nombre de lista y un presupuesto mayor a 0 para optimizar.';
      return;
    }

    if (!this.list?.items?.length) {
      this.optimizeError = 'Debes agregar al menos un producto a la lista antes de optimizar.';
      return;
    }

    this.lastOptimizationMode = mode;
    this.isOptimizing = true;
    this.optimizedResult = null;

    const payload = this.listState.buildOptimizationRequest(mode);

    this.liquiVerdeService.optimizeList(payload).subscribe({
      next: (resp: RestResponse<OptimizationResultDto>) => {
        this.isOptimizing = false;
        this.optimizedResult = resp.body ?? null;
      },
      error: (error) => {
        this.isOptimizing = false;
        this.optimizeError =
          'Ocurrió un error al optimizar la lista. Intenta nuevamente.';
      },
    });
  }

  backToList(): void {
    this.optimizedResult = null;
    this.optimizeError = null;
  }

  saveList() {
    if (this.optimizedResult) {
      // se aplican items optimizados a la lista actual
      const items = this.optimizedResult.items.map(i => ({
        barcode: i.barcode,
        name: i.name,
        price: i.price,
        quantity: i.selectedQuantity ?? i.quantity,
        sustainabilityScore: i.sustainabilityScore,
      }));

      this.listState['_currentList$'].next({
        ...this.list!,
        items,
      });
    }
    this.listState.saveCurrentList();
    this.backToList();
  }

  onNewList(): void {
    // limpiar
    this.nameTouched = false;
    this.budgetTouched = false;
    this.optimizeError = null;
    this.optimizedResult = null;

    // resetear la lista actual
    this.listState.setName('Mi Lista');
    this.listState.setBudget(null);
    this.listState.clearList();
  }

}
