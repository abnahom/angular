import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [class]="status" (click)="badgeClicked.emit(status)">{{ status | uppercase }}</span>`,
  styles: [`
    .badge { padding: 4px 12px; border-radius: 20px; font-weight: bold; cursor: pointer; }
    .success { background: #28a745; color: white; }
    .failed { background: #dc3545; color: white; }
    .pending { background: #ffc107; color: black; }
  `]
})
export class StatusBadgeComponent {
  @Input() status: 'success' | 'failed' | 'pending' = 'pending';
  @Output() badgeClicked = new EventEmitter<string>();
}