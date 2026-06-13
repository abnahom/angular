import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Transaction, PaymentPayload, PaymentStatus } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private transactionSubject = new BehaviorSubject<Transaction | null>(null);
  currentTransaction$ = this.transactionSubject.asObservable();

  initiatePayment(payload: PaymentPayload): string {
    const txRef = crypto.randomUUID();
    const recipient = payload.method === 'mobile'
      ? payload.phoneNumber!
      : payload.accountNumber!;

    const newTx: Transaction = {
      txRef,
      amount: payload.amount,
      note: payload.note,
      method: payload.method,
      recipient,
      status: 'pending',
      provider: payload.provider,
      bankName: payload.bankName,
      createdAt: new Date(),
    };
    this.transactionSubject.next(newTx);
    return txRef;
  }

  resolveTransaction(txRef: string, status: 'success' | 'failed'): void {
    const current = this.transactionSubject.value;
    if (current && current.txRef === txRef && current.status === 'pending') {
      this.transactionSubject.next({
        ...current,
        status,
        resolvedAt: new Date(),
      });
    }
  }

  clearTransaction(): void {
    this.transactionSubject.next(null);
  }
}