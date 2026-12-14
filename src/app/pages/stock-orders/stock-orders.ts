import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
@Component({ selector: 'app-stock-orders', standalone: true, imports: [CommonModule], templateUrl: './stock-orders.html', styleUrl: './stock-orders.css' })
export class StockOrdersPageComponent { @Input({ required: true }) ctx!: AppComponent; }
