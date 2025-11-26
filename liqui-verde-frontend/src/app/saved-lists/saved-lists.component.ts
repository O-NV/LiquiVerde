import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ListStateService } from '../../_services/list-state.service';
import { SavedShoppingList } from '../../_models/list.model';

@Component({
  selector: 'app-saved-lists',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, DatePipe],
  templateUrl: './saved-lists.component.html',
  styleUrls: ['./saved-lists.component.css'],
})
export class SavedListsComponent {
  @Output() openAndOptimize = new EventEmitter<string>();
  savedLists: SavedShoppingList[] = [];

  constructor(private readonly listState: ListStateService) {
    this.listState.savedLists$.subscribe((lists) => {
      this.savedLists = lists;
    });
  }

  openList(list: SavedShoppingList) {
    this.listState.loadSavedList(list.id);
  }

  deleteList(list: SavedShoppingList) {
    this.listState.deleteSavedList(list.id);
  }

  getTotalCost(list: SavedShoppingList): number {
    return list.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );
  }

  getProductCount(list: SavedShoppingList): number {
    return list.items.length;
  }

  onOpen(listId: string) {
    this.openAndOptimize.emit(listId);
  }
}
