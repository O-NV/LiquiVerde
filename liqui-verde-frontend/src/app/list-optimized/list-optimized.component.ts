import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { OptimizationResultDto } from '../../_models/optimization.model';

@Component({
  selector: 'app-list-optimized',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  templateUrl: './list-optimized.component.html',
  styleUrls: ['./list-optimized.component.css'],
})
export class ListOptimizedComponent {
  @Input() result!: OptimizationResultDto;
  @Input() mode: 'impact' | 'impact_and_savings' = 'impact';

  @Output() back = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  get optimizationTitle(): string {
    switch (this.mode) {
      case 'impact':
        return 'Optimización por Impacto Ambiental';
      case 'impact_and_savings':
      default:
        return 'Optimización por Ahorros + Impacto';
    }
  }

  get optimizationSubtitle(): string {
    switch (this.mode) {
      case 'impact':
        return 'Lista optimizada priorizando la sostenibilidad.';
      case 'impact_and_savings':
      default:
        return 'Lista optimizada equilibrando ahorro y sostenibilidad.';
    }
  }

  get budgetUsedPercent(): number {
    return (this.result.savingsPercentage) * 100;
  }

  get impactReduction(): number {
    return this.result.baselineImpact - this.result.optimizedImpact;
  }

  onBack(): void {
    this.back.emit();
  }

  onSave(): void {
    this.save.emit();
  }
}
