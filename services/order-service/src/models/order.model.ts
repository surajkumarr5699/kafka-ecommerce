import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface IOrder extends Document {
  customerId: string;
  customerEmail: string;
  items: IOrderItem[];
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentId?: string; // Reference to payment record
  stockReservationIds?: string[]; // References to stock reservations
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 }
}, { _id: false });

const OrderSchema = new Schema({
  customerId: { 
    type: String, 
    required: true, 
    index: true 
  },
  customerEmail: { 
    type: String, 
    required: true,
    lowercase: true,
    trim: true
  },
  items: {
    type: [OrderItemSchema],
    required: true,
    validate: {
      validator: (items: IOrderItem[]) => items.length > 0,
      message: 'Order must have at least one item'
    }
  },
  totalAmount: { 
    type: Number, 
    required: true,
    min: 0
  },
  status: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    default: 'PENDING',
    index: true
  },
  paymentId: {
    type: String,
    index: true
  },
  stockReservationIds: [{
    type: String
  }]
}, {
  timestamps: true,
  collection: 'orders'
});

// Indexes for common queries
OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export const OrderModel = mongoose.model<IOrder>('Order', OrderSchema);
