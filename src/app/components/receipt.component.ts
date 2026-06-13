import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EtbCurrencyPipe } from '../pipe/etb-currency.pipe';
import { PaymentService } from '../services/payment.service';
import { StatusBadgeComponent } from './status-badge.component';


@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [CommonModule, EtbCurrencyPipe, StatusBadgeComponent],
  template: `
    <div *ngIf="transaction; else noTx">
      <h2>Receipt</h2>
      <p>Reference: {{ transaction.txRef }}</p>
      <p>Amount: {{ transaction.amount | etbCurrency }}</p>
      <p>Method: {{ transaction.method === 'mobile' ? 'Mobile Wallet' : 'Bank Transfer' }}</p>
      <p>Recipient: {{ maskRecipient(transaction.recipient) }}</p>
      <app-status-badge [status]="transaction.status" (badgeClicked)="onBadgeClick($event)"></app-status-badge>
      <p *ngIf="transaction.resolvedAt">Timestamp: {{ transaction.resolvedAt | date:'medium' }}</p>
      <button (click)="newPayment()">Make Another Payment</button>
    </div>
    <ng-template #noTx><p>No transaction found. <button (click)="goToPay()">Go to Payment</button></p></ng-template>
  `
})
export class ReceiptComponent implements OnInit {
  transaction: any;

  constructor(private paymentService: PaymentService, private router: Router) {
    this.transaction = this.paymentService.currentTransaction$;
  }

  ngOnInit() {
    this.transaction.subscribe((tx: { status: string; }) => {
      if (!tx || tx.status === 'pending') this.router.navigate(['/pay']);
    });
  }

  maskRecipient(recipient: string): string {
    if (recipient.length <= 4) return '****';
    return '*'.repeat(recipient.length - 4) + recipient.slice(-4);
  }

  onBadgeClick(status: string) {
    alert(`Status clicked: ${status}`);
  }

  newPayment() {
    this.paymentService.clearTransaction();
    this.router.navigate(['/pay']);
  }

  goToPay() {
    this.router.navigate(['/pay']);
  }
}