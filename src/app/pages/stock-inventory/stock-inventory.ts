import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
import { InventoryProductRowComponent } from '../../components/inventory-product-row/inventory-product-row';

@Component({ selector: 'app-stock-inventory', standalone: true, imports: [CommonModule, InventoryProductRowComponent], templateUrl: './stock-inventory.html', styleUrl: './stock-inventory.css' })
export class StockInventoryPageComponent { @Input({ required: true }) ctx!: AppComponent; }
