import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { CommonModule } from '@angular/common';
import { ProductScannerComponent } from '../product-scanner/product-scanner.component';
import { ProductDetailComponent } from '../product-detail/product-detail.component';
import { ListComponent } from '../list/list.component';
import { SavedListsComponent } from '../saved-lists/saved-lists.component';
import { ProductAggregatedDto } from '../../_models/product.model';
import { ListStateService } from '../../_services/list-state.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    ProductScannerComponent,
    ProductDetailComponent,
    ListComponent,
    SavedListsComponent,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  activeTab: 'search' | 'list' | 'saved' = 'search';

  product = null;
  isLoading = false;
  errorMessage = null;

  constructor(private readonly listState: ListStateService) {}

  onProductLoaded(event: any) {
    this.product = event.product;
    this.isLoading = event.isLoading;
    this.errorMessage = event.errorMessage;
  }

  clearProduct() {
    this.product = null;
    this.errorMessage = null;
  }

  setTab(tab: 'search' | 'list' | 'saved') {
    this.activeTab = tab;
  }

  onAddProductToList(product: ProductAggregatedDto) {
    this.listState.addItemFromProduct(product);
    this.activeTab = 'list';
  }

  openSavedList(id: string) {
    this.listState.loadSavedList(id);
    this.activeTab = 'list';
  }
}
