import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';

@Component({ selector: 'app-stock-sidebar', standalone: true, imports: [CommonModule], templateUrl: './stock-sidebar.html', styleUrl: './stock-sidebar.css' })
export class StockSidebarComponent { @Input({ required: true }) ctx!: AppComponent; }
