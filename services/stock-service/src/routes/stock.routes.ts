import { Router, Request, Response } from 'express';
import { InventoryRepository } from '../repositories/inventory.repository';
import { StockReservationRepository } from '../repositories/stock-reservation.repository';
import { Logger } from '@ecommerce/common';

export function createStockRoutes(
  inventoryRepository: InventoryRepository,
  reservationRepository: StockReservationRepository,
  logger: Logger
): Router {
  const router = Router();

  // Get stock info by product ID
  router.get('/:productId', async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;
      const inventory = await inventoryRepository.findByProductId(productId);

      if (!inventory) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json(inventory);
    } catch (error) {
      logger.error('Error fetching stock', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get all inventory
  router.get('/', async (req: Request, res: Response) => {
    try {
      const inventory = await inventoryRepository.findAll();
      res.json(inventory);
    } catch (error) {
      logger.error('Error fetching inventory', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get reservations by order ID
  router.get('/reservations/order/:orderId', async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      const reservations = await reservationRepository.findByOrderId(orderId);

      res.json(reservations);
    } catch (error) {
      logger.error('Error fetching reservations', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get reservation by ID
  router.get('/reservations/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const reservation = await reservationRepository.findById(id);

      if (!reservation) {
        return res.status(404).json({ error: 'Reservation not found' });
      }

      res.json(reservation);
    } catch (error) {
      logger.error('Error fetching reservation', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create inventory/product
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { productId, productName, availableQuantity, price, description, image, category } = req.body;

      // Validate required fields
      if (!productId || !productId.trim()) {
        return res.status(400).json({ error: 'Product ID is required' });
      }
      if (!productName || !productName.trim()) {
        return res.status(400).json({ error: 'Product name is required' });
      }
      if (availableQuantity === undefined || availableQuantity === null || isNaN(availableQuantity)) {
        return res.status(400).json({ error: 'Available quantity is required and must be a number' });
      }
      if (price === undefined || price === null || isNaN(price) || price <= 0) {
        return res.status(400).json({ error: 'Price is required and must be a positive number' });
      }

      // Check if product already exists
      const existingProduct = await inventoryRepository.findByProductId(productId);
      if (existingProduct) {
        return res.status(409).json({ error: 'Product with this ID already exists' });
      }

      const inventory = await inventoryRepository.create({
        productId: productId.trim(),
        productName: productName.trim(),
        availableQuantity: parseInt(availableQuantity, 10),
        reservedQuantity: 0,
        price: parseFloat(price),
        description: description ? description.trim() : '',
        image: image ? image.trim() : '',
        category: category ? category.trim() : 'Uncategorized'
      });

      logger.info('Inventory created', { productId, productName, price });
      res.status(201).json(inventory);
    } catch (error) {
      logger.error('Error creating inventory', { error });
      res.status(500).json({ 
        error: 'Failed to create product',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Update inventory/product
  router.put('/:productId', async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;
      const { productName, availableQuantity, price, description, image, category } = req.body;

      // Validate input
      if (productName !== undefined && !productName.trim()) {
        return res.status(400).json({ error: 'Product name cannot be empty' });
      }
      if (availableQuantity !== undefined && (isNaN(availableQuantity) || availableQuantity < 0)) {
        return res.status(400).json({ error: 'Available quantity must be a non-negative number' });
      }
      if (price !== undefined && (isNaN(price) || price <= 0)) {
        return res.status(400).json({ error: 'Price must be a positive number' });
      }

      // Check if product exists
      const existingInventory = await inventoryRepository.findByProductId(productId);
      if (!existingInventory) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Prepare update data
      const updateData: any = {};
      if (productName !== undefined) updateData.productName = productName.trim();
      if (availableQuantity !== undefined) updateData.availableQuantity = parseInt(availableQuantity, 10);
      if (price !== undefined) updateData.price = parseFloat(price);
      if (description !== undefined) updateData.description = description.trim();
      if (image !== undefined) updateData.image = image.trim();
      if (category !== undefined) updateData.category = category.trim();

      // Update the inventory
      const updatedInventory = await inventoryRepository.update(productId, updateData);
      
      if (!updatedInventory) {
        throw new Error('Failed to update product');
      }

      logger.info('Inventory updated', { 
        productId, 
        updatedFields: Object.keys(updateData) 
      });
      
      res.json(updatedInventory);
    } catch (error) {
      console.error('Error updating inventory:', error);
      logger.error('Error updating inventory', { 
        productId: req.params.productId, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      res.status(500).json({ 
        error: 'Failed to update product',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Delete inventory/product
  router.delete('/:productId', async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;

      // Validate productId
      if (!productId || !productId.trim()) {
        return res.status(400).json({ error: 'Product ID is required' });
      }

      // Check if product exists
      const existingInventory = await inventoryRepository.findByProductId(productId);
      if (!existingInventory) {
        return res.status(404).json({ 
          error: 'Product not found',
          productId
        });
      }

      // Prevent deletion if there are reserved items
      if (existingInventory.reservedQuantity > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete product with reserved items',
          productId,
          reservedQuantity: existingInventory.reservedQuantity,
          suggestion: 'Release or fulfill all reservations before deleting'
        });
      }

      // Delete the product
      const result = await inventoryRepository.delete(productId);
      
      if (!result) {
        throw new Error('Failed to delete product');
      }

      logger.info('Product deleted successfully', { 
        productId,
        productName: existingInventory.productName 
      });
      
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting product:', error);
      logger.error('Error deleting product', { 
        productId: req.params.productId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      res.status(500).json({ 
        error: 'Failed to delete product',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  return router;
}
