import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
import { CountUpDirective } from '../../directives/count-up.directive';
import { InventoryStatCardComponent } from '../../components/inventory-stat-card/inventory-stat-card';
@Component({ selector: 'app-stock-overview', standalone: true, imports: [CommonModule, CountUpDirective, InventoryStatCardComponent], templateUrl: './stock-overview.html', styleUrl: './stock-overview.css' })
export class StockOverviewPageComponent { @Input({ required: true }) ctx!: AppComponent; }
