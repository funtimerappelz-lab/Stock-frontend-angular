import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
@Component({ selector: 'app-stock-purchasing', standalone: true, imports: [CommonModule], templateUrl: './stock-purchasing.html', styleUrl: './stock-purchasing.css' })
export class StockPurchasingPageComponent { @Input({ required: true }) ctx!: AppComponent; }
