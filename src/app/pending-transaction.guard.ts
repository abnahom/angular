import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { ProcessingComponent } from './components/processing.component';
import { PaymentService } from './services/payment.service';


@Injectable({ providedIn: 'root' })
export class PendingTransactionGuard implements CanDeactivate<ProcessingComponent> {
  constructor(private paymentService: PaymentService) {}

  async canDeactivate(): Promise<boolean> {
    const tx = await this.paymentService.currentTransaction$.pipe().toPromise();
    if (tx?.status === 'pending') {
      return confirm('A payment is being verified. If you leave now the payment may still be deducted. Are you sure?');
    }
    return true;
  }
}