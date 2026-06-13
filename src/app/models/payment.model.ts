export type PaymentStatus = 'initiated' | 'pending' | 'success' | 'failed' | 'expired';

export interface PaymentPayload {
  amount: number;
  note?: string;
  method: 'mobile' | 'bank';
  phoneNumber?: string;
  provider?: 'Telebirr' | 'M-Birr' | 'HelloCash';
  accountNumber?: string;
  bankName?: string;
  accountHolderName?: string;
}

export interface Transaction {
  txRef: string;
  amount: number;
  note?: string;
  method: 'mobile' | 'bank';
  recipient: string;       // masked later
  status: PaymentStatus;
  provider?: string;
  bankName?: string;
  createdAt: Date;
  resolvedAt?: Date;
}