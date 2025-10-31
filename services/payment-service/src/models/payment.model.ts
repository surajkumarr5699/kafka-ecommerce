import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  orderId: string;
  customerId?: string;
  customerEmail?: string;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  transactionId?: string;
  failureReason?: string;
  metadata?: any;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema({
  orderId: { type: String, required: true, unique: true, index: true }, // Reference to Order._id
  amount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED'],
    default: 'PENDING',
    index: true
  },
  paymentMethod: { type: String, required: true },
  transactionId: { type: String, sparse: true },
  failureReason: String,
  metadata: Schema.Types.Mixed,
  processedAt: Date
}, {
  timestamps: true,
  collection: 'payments'
});

// Indexes for common queries
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ transactionId: 1 }, { sparse: true });

export const PaymentModel = mongoose.model<IPayment>('Payment', PaymentSchema);
