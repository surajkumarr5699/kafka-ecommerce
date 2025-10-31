import mongoose, { Schema, Document } from 'mongoose';

export interface IReservation extends Document {
  orderId: string;
  productId: string;
  quantity: number;
  status: 'PENDING' | 'RESERVED' | 'RELEASED' | 'CONFIRMED' | 'FAILED';
  expiresAt?: Date;
  failureReason?: string;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema({
  orderId: { type: String, required: true, index: true },
  productId: { type: String, required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  status: {
    type: String,
    enum: ['PENDING', 'RESERVED', 'RELEASED', 'CONFIRMED'],
    default: 'PENDING',
    index: true
  },
  expiresAt: Date,
  failureReason: String,
  metadata: Schema.Types.Mixed
}, {
  timestamps: true,
  collection: 'reservations'
});

// Compound index for unique order-product combinations
ReservationSchema.index({ orderId: 1, productId: 1 }, { unique: true });
ReservationSchema.index({ status: 1, createdAt: -1 });

export const ReservationModel = mongoose.model<IReservation>('Reservation', ReservationSchema);
