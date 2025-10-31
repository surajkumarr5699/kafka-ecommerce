import { InventoryModel, IInventory } from '../models/inventory.model';
import { Logger } from '@ecommerce/common';

export class InventoryRepository {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async create(inventoryData: Partial<IInventory>): Promise<IInventory> {
    const inventory = new InventoryModel(inventoryData);
    return await inventory.save();
  }

  async findById(id: string): Promise<IInventory | null> {
    return await InventoryModel.findById(id);
  }

  async findByProductId(productId: string): Promise<IInventory | null> {
    return await InventoryModel.findOne({ productId });
  }

  async updateQuantity(
    productId: string,
    availableQuantity: number,
    reservedQuantity: number
  ): Promise<IInventory | null> {
    const inventory = await this.findByProductId(productId);
    if (!inventory) return null;

    inventory.availableQuantity = availableQuantity;
    inventory.reservedQuantity = reservedQuantity;
    inventory.totalQuantity = availableQuantity + reservedQuantity;

    return await inventory.save();
  }

  async reserveStock(productId: string, quantity: number): Promise<boolean> {
    const inventory = await this.findByProductId(productId);
    if (!inventory || inventory.availableQuantity < quantity) {
      return false;
    }

    inventory.availableQuantity -= quantity;
    inventory.reservedQuantity += quantity;
    await inventory.save();

    return true;
  }

  async releaseStock(productId: string, quantity: number): Promise<boolean> {
    const inventory = await this.findByProductId(productId);
    if (!inventory || inventory.reservedQuantity < quantity) {
      return false;
    }

    inventory.reservedQuantity -= quantity;
    inventory.availableQuantity += quantity;
    await inventory.save();

    return true;
  }

  async commitReservation(productId: string, quantity: number): Promise<boolean> {
    const inventory = await this.findByProductId(productId);
    if (!inventory || inventory.reservedQuantity < quantity) {
      return false;
    }

    inventory.reservedQuantity -= quantity;
    inventory.totalQuantity = inventory.availableQuantity + inventory.reservedQuantity;
    await inventory.save();

    return true;
  }

  async addStock(productId: string, quantity: number): Promise<IInventory | null> {
    const inventory = await this.findByProductId(productId);
    if (!inventory) return null;

    inventory.availableQuantity += quantity;
    inventory.totalQuantity = inventory.availableQuantity + inventory.reservedQuantity;

    return await inventory.save();
  }

  async findAll(): Promise<IInventory[]> {
    return await InventoryModel.find().sort({ productId: 1 });
  }

  async findLowStock(threshold: number = 10): Promise<IInventory[]> {
    return await InventoryModel.find({
      availableQuantity: { $lte: threshold }
    });
  }

  async update(productId: string, updateData: Partial<IInventory>): Promise<IInventory | null> {
    const inventory = await this.findByProductId(productId);
    if (!inventory) return null;

    // Update fields
    if (updateData.productName !== undefined) inventory.productName = updateData.productName;
    if (updateData.availableQuantity !== undefined) inventory.availableQuantity = updateData.availableQuantity;
    if (updateData.price !== undefined) inventory.price = updateData.price;
    if (updateData.description !== undefined) inventory.description = updateData.description;
    if (updateData.image !== undefined) inventory.image = updateData.image;
    if (updateData.category !== undefined) inventory.category = updateData.category;

    return await inventory.save();
  }

  async delete(productId: string): Promise<boolean> {
    const result = await InventoryModel.deleteOne({ productId });
    return result.deletedCount > 0;
  }
}
