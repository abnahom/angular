import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationExtras } from '@angular/router';
import { interval, Subscription, timeout, firstValueFrom } from 'rxjs';
import { PaymentService } from '../services/payment.service';

@Component({
  selector: 'app-processing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="processing">
      <div class="spinner"></div>
      <p>{{ message }}</p>
      <button (click)="cancel()">Cancel Payment</button>
    </div>
  `,
  styles: [`
    .spinner { border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 20px auto; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  `]
})
export class ProcessingComponent implements OnInit, OnDestroy {
  message = 'Verifying your payment...';
  private pollSubscription?: Subscription;
  private isResolved = false;

  constructor(private router: Router, private paymentService: PaymentService) {}

  async ngOnInit() {
    const txRef = history.state.txRef;
    if (!txRef) {
      this.router.navigate(['/pay']);
      return;
    }
    this.startPolling(txRef);
  }

  private startPolling(txRef: string) {
    const startTime = Date.now();
    this.pollSubscription = interval(3000).subscribe(async () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed > 120) {
        this.resolvePayment(txRef, 'failed');
        return;
      }
      // Simulate random resolution after 6–15 seconds
      if (!this.isResolved && elapsed > 6) {
        const success = Math.random() < 0.7;
        if (success || elapsed > 15) {
          const status = success ? 'success' : 'failed';
          this.resolvePayment(txRef, status);
        }
      }
    });
  }

  private resolvePayment(txRef: string, status: 'success' | 'failed') {
    if (this.isResolved) return;
    this.isResolved = true;
    this.paymentService.resolveTransaction(txRef, status);
    this.pollSubscription?.unsubscribe();
    this.router.navigate(['/pay/receipt']);
  }

  cancel() {
    // CanDeactivate guard will handle confirmation
    this.pollSubscription?.unsubscribe();
    this.router.navigate(['/pay']);
  }

  ngOnDestroy() {
    this.pollSubscription?.unsubscribe();
  }
}