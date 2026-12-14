import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
@Component({ selector: 'app-stock-customers', standalone: true, imports: [CommonModule], templateUrl: './stock-customers.html', styleUrl: './stock-customers.css' })
export class StockCustomersPageComponent { @Input({ required: true }) ctx!: AppComponent; }
