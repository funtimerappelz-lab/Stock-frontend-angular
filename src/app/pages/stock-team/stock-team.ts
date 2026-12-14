import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import type { AppComponent } from '../../app';
@Component({ selector: 'app-stock-team', standalone: true, imports: [CommonModule], templateUrl: './stock-team.html', styleUrl: './stock-team.css' })
export class StockTeamPageComponent { @Input({ required: true }) ctx!: AppComponent; }
