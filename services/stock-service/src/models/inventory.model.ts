import mongoose, { Schema, Document } from 'mongoose';

export interface IInventory extends Document {
  productId: string;
  productName: string;
  availableQuantity: number;
  reservedQuantity: number;
  totalQuantity: number;
  price: number;
  description?: string;
  image?: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema = new Schema({
  productId: { type: String, required: true, unique: true, index: true },
  productName: { type: String, required: true },
  availableQuantity: { type: Number, min: 0, default: 0 },
  reservedQuantity: { type: Number, min: 0, default: 0 },
  totalQuantity: { type: Number, min: 0 },
  price: { type: Number, required: true, min: 0 },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  category: { type: String, default: 'Uncategorized' }
}, {
  timestamps: true,
  collection: 'inventory'
});

// Pre-save hook to calculate totalQuantity
InventorySchema.pre('save', function(next) {
  this.totalQuantity = (this.availableQuantity || 0) + (this.reservedQuantity || 0);
  next();
});

export const InventoryModel = mongoose.model<IInventory>('Inventory', InventorySchema);
