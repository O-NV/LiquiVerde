import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { LiquiVerdeService } from '../../_services/liqui-verde.service';
import { ProductAggregatedDto } from '../../_models/product.model';
import { RestResponse } from '../config/rest-response';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { QUICK_SCAN_ITEMS } from '../config/constants/quick-scan.config';

@Component({
  selector: 'app-product-scanner',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule
  ],
  templateUrl: './product-scanner.component.html',
  styleUrls: ['./product-scanner.component.css'],
})
export class ProductScannerComponent {

  @Output() searchState = new EventEmitter<any>(); 

  barcode = '';
  isLoading = false;
  errorMessage: string | null = null;
  product: ProductAggregatedDto | null = null;
  quickScanItems = QUICK_SCAN_ITEMS;

  constructor(private readonly liquiVerdeService: LiquiVerdeService) {}

  onSearch(): void {
    const code = this.barcode.trim();
    if (!code) {
      this.searchState.emit({
        product: null,
        isLoading: false,
        errorMessage: 'Ingresa un código de barras para buscar.',
      });
      return;
    }
    this.searchState.emit({
      product: null,
      isLoading: true,
      errorMessage: null,
    });

    this.isLoading = true;

    this.liquiVerdeService.getProductByBarcode(code).subscribe({
      next: (resp: RestResponse<ProductAggregatedDto>) => {
        this.product = resp.body ?? null;

        this.searchState.emit({
          product: this.product,
          isLoading: false,
          errorMessage: this.product ? null : 'Producto no encontrado',
        });
      },
      error: (error) => {       
        this.searchState.emit({
          product: null,
          isLoading: false,
          errorMessage: error.error.message || 'Error al buscar el producto.',
        });
      },
    });
  }

  onQuickScan(code: string): void {
    this.barcode = code;
    this.onSearch();
  }
}
