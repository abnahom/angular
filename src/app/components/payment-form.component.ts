import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EtbCurrencyPipe } from '../pipe/etb-currency.pipe';
import { NumericOnlyDirective } from '../pipe/numeric-only.directive';
import { PaymentService } from '../services/payment.service';
import { PaymentPayload } from '../models/payment.model';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, EtbCurrencyPipe, NumericOnlyDirective],
  template: `
    <form [formGroup]="paymentForm" (ngSubmit)="onSubmit()" style="max-width:500px; margin:20px auto;">
      <h2>Payment Form</h2>
      <label>Amount (ETB)</label>
      <input formControlName="amount" appNumericOnly>
      <div *ngIf="paymentForm.get('amount')?.invalid && paymentForm.get('amount')?.touched">1–50,000 ETB</div>

      <label>Note (optional, max 50)</label>
      <input formControlName="note" maxlength="50">
      <div>{{ paymentForm.get('note')?.value?.length || 0 }}/50</div>

      <label>Payment Method</label>
      <div>
        <label><input type="radio" formControlName="method" value="mobile"> Mobile Wallet</label>
        <label><input type="radio" formControlName="method" value="bank"> Bank Transfer</label>
      </div>

      <ng-container *ngIf="method === 'mobile'">
        <label>Phone Number (09XXXXXXXX)</label>
        <input formControlName="phoneNumber" appNumericOnly>
        <label>Provider</label>
        <select formControlName="provider">
          <option value="">Select</option>
          <option>Telebirr</option><option>M-Birr</option><option>HelloCash</option>
        </select>
      </ng-container>

      <ng-container *ngIf="method === 'bank'">
        <label>Account Number (13 digits)</label>
        <input formControlName="accountNumber" appNumericOnly>
        <label>Bank Name</label>
        <select formControlName="bankName">
          <option value="">Select</option><option>Commercial Bank</option><option>Dashen</option>
        </select>
        <label>Account Holder Name</label>
        <input formControlName="accountHolderName">
      </ng-container>

      <button type="submit" [disabled]="paymentForm.invalid">Pay {{ paymentForm.get('amount')?.value | etbCurrency }}</button>
    </form>
  `
})
export class PaymentFormComponent implements OnInit {
  paymentForm: FormGroup;
  method: 'mobile' | 'bank' = 'mobile';

  constructor(private fb: FormBuilder, private router: Router, private paymentService: PaymentService) {
    this.paymentForm = this.fb.group({
      amount: [null, [Validators.required, Validators.min(1), Validators.max(50000)]],
      note: ['', Validators.maxLength(50)],
      method: ['mobile', Validators.required]
    });
  }

  ngOnInit() {
    this.paymentForm.get('method')?.valueChanges.subscribe((method: 'mobile' | 'bank') => {
      this.method = method;
      this.updateConditionalFields(method);
    });
    this.updateConditionalFields('mobile');
  }

  private updateConditionalFields(method: 'mobile' | 'bank') {
    if (method === 'mobile') {
      if (this.paymentForm.contains('accountNumber')) this.paymentForm.removeControl('accountNumber');
      if (this.paymentForm.contains('bankName')) this.paymentForm.removeControl('bankName');
      if (this.paymentForm.contains('accountHolderName')) this.paymentForm.removeControl('accountHolderName');
      if (!this.paymentForm.contains('phoneNumber')) {
        this.paymentForm.addControl('phoneNumber', this.fb.control('', [Validators.required, Validators.pattern(/^09\d{8}$/)]));
        this.paymentForm.addControl('provider', this.fb.control('', Validators.required));
      }
    } else {
      if (this.paymentForm.contains('phoneNumber')) this.paymentForm.removeControl('phoneNumber');
      if (this.paymentForm.contains('provider')) this.paymentForm.removeControl('provider');
      if (!this.paymentForm.contains('accountNumber')) {
        this.paymentForm.addControl('accountNumber', this.fb.control('', [Validators.required, Validators.pattern(/^\d{13}$/)]));
        this.paymentForm.addControl('bankName', this.fb.control('', Validators.required));
        this.paymentForm.addControl('accountHolderName', this.fb.control('', [Validators.required, Validators.minLength(3)]));
      }
    }
  }

  onSubmit() {
    if (this.paymentForm.invalid) return;
    const raw = this.paymentForm.value;
    const payload: PaymentPayload = {
      amount: raw.amount,
      note: raw.note,
      method: this.method,
      phoneNumber: raw.phoneNumber,
      provider: raw.provider,
      accountNumber: raw.accountNumber,
      bankName: raw.bankName,
      accountHolderName: raw.accountHolderName
    };
    const txRef = this.paymentService.initiatePayment(payload);
    this.router.navigate(['/pay/processing'], { state: { txRef } });
  }
}