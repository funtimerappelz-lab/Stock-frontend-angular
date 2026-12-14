import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'tr[inventoryProductRow]',
  standalone: true,
  templateUrl: './inventory-product-row.html',
  styleUrl: './inventory-product-row.css',
})
export class InventoryProductRowComponent {
  @Input({ required: true }) productId = 0;
  @Input({ required: true }) name = '';
  @Input({ required: true }) sku = '';
  @Input({ required: true }) category = '';
  @Input() price = 0;
  @Input() stock = 0;
  @Input() reorderAt = 0;
  @Input() mark = '';
  @Input() color = '';
  @Input() status = '';
  @Input() statusClass = '';
  @Input() canRestock = false;
  @Output() restock = new EventEmitter<number>();
  money(value: number): string { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value); }
}
