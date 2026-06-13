import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PaymentService } from '../payment.service';
import { EtbCurrencyPipe } from '../etb-currency.pipe';
import { NumericOnlyDirective } from '../numeric-only.directive';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, EtbCurrencyPipe, NumericOnlyDirective],
  templateUrl: './payment-form.component.html'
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
    const mobileControls = ['phoneNumber', 'provider'];
    const bankControls = ['accountNumber', 'bankName', 'accountHolderName'];

    if (method === 'mobile') {
      bankControls.forEach(ctrl => {
        if (this.paymentForm.contains(ctrl)) this.paymentForm.removeControl(ctrl);
      });
      if (!this.paymentForm.contains('phoneNumber')) {
        this.paymentForm.addControl('phoneNumber', this.fb.control('', [Validators.required, Validators.pattern(/^09\d{8}$/)]));
        this.paymentForm.addControl('provider', this.fb.control('', Validators.required));
      }
    } else {
      mobileControls.forEach(ctrl => {
        if (this.paymentForm.contains(ctrl)) this.paymentForm.removeControl(ctrl);
      });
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