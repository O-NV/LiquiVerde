import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProductAggregatedDto } from '../../_models/product.model';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule, 
    MatIconModule, 
    MatButtonModule, 
    MatProgressSpinnerModule,
    MatCardModule
  ],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css'],
})
export class ProductDetailComponent {
  @Input() product: ProductAggregatedDto | null = null;
  @Input() isLoading = false;
  @Input() errorMessage: string | null = null;
  

  @Output() clear = new EventEmitter<void>();
  @Output() addToList = new EventEmitter<ProductAggregatedDto>();

  onClear(): void {
    this.clear.emit();
  }

  getSustainabilityLabel(score: number | null | undefined): string {
    if (score == null) return 'Sin datos';
    if (score >= 0.8) return 'Excelente';
    if (score >= 0.6) return 'Muy bueno';
    if (score >= 0.4) return 'Bueno';
    if (score >= 0.2) return 'Moderado';
    return 'Bajo';
  }

  getImpactPercent(score: number | null | undefined): number {
    if (score == null) return 0;
    return Math.max(0, Math.min(100, Math.round(score * 100)));
  }

  onAddToList(): void {
    if (this.product) {
      this.addToList.emit(this.product);
    }
  }
}
