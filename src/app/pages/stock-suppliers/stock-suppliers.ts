import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
@Component({ selector: 'app-stock-suppliers', standalone: true, imports: [CommonModule], templateUrl: './stock-suppliers.html', styleUrl: './stock-suppliers.css' })
export class StockSuppliersPageComponent { @Input({ required: true }) ctx!: AppComponent; }
