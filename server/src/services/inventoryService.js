const { InventoryStock, StockMovement, Product, ProductBatch, Warehouse, WarehouseLocation, sequelize } = require('../models');
const { Op } = require('sequelize');

async function getStock(tenantId, filters = {}) {
  const where = { tenant_id: tenantId };
  if (filters.warehouse_id) where.warehouse_id = filters.warehouse_id;
  if (filters.product_id) where.product_id = filters.product_id;

  return InventoryStock.findAll({
    where,
    include: [
      { model: Product, attributes: ['id', 'name', 'sku', 'unit_of_measure'] },
      { model: ProductBatch, attributes: ['id', 'batch_number', 'expiry_date'] },
      { model: Warehouse, attributes: ['id', 'name', 'code'] },
      { model: WarehouseLocation, attributes: ['id', 'label'] },
    ],
    order: [['updated_at', 'DESC']],
  });
}

async function getLowStock(tenantId) {
  const products = await Product.findAll({
    where: { tenant_id: tenantId, is_active: true, reorder_level: { [Op.gt]: 0 } },
    include: [{
      model: InventoryStock,
      attributes: ['quantity_on_hand', 'quantity_reserved'],
    }],
  });

  return products.filter((p) => {
    const totalAvailable = p.InventoryStocks.reduce(
      (sum, s) => sum + s.quantity_on_hand - s.quantity_reserved, 0
    );
    return totalAvailable < p.reorder_level;
  }).map((p) => ({
    ...p.toJSON(),
    totalAvailable: p.InventoryStocks.reduce(
      (sum, s) => sum + s.quantity_on_hand - s.quantity_reserved, 0
    ),
  }));
}

async function getExpiringBatches(tenantId, days = 30) {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + days);

  return ProductBatch.findAll({
    where: {
      tenant_id: tenantId,
      expiry_date: { [Op.lte]: expiryDate },
      is_active: true,
      quantity_available: { [Op.gt]: 0 },
    },
    include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
    order: [['expiry_date', 'ASC']],
  });
}

async function adjustStock({ tenantId, productId, productBatchId, warehouseId, locationId, quantity, type, notes, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const movementType = quantity > 0 ? 'adjustment_in' : 'adjustment_out';

    // Find or create inventory stock record
    let [stock] = await InventoryStock.findOrCreate({
      where: {
        tenant_id: tenantId,
        product_batch_id: productBatchId,
        warehouse_id: warehouseId,
        location_id: locationId || null,
      },
      defaults: {
        product_id: productId,
        quantity_on_hand: 0,
        quantity_reserved: 0,
      },
      transaction,
      lock: true,
    });

    const newQty = stock.quantity_on_hand + quantity;
    if (newQty < 0) {
      throw Object.assign(new Error('Insufficient stock for adjustment'), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    await stock.update({ quantity_on_hand: newQty }, { transaction });

    await StockMovement.create({
      tenant_id: tenantId,
      product_id: productId,
      product_batch_id: productBatchId,
      warehouse_id: warehouseId,
      location_id: locationId,
      movement_type: movementType,
      quantity,
      reference_type: 'adjustment',
      notes,
      performed_by: userId,
    }, { transaction });

    await transaction.commit();
    return stock;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function transferStock({ tenantId, productId, productBatchId, fromWarehouseId, fromLocationId, toWarehouseId, toLocationId, quantity, notes, userId }) {
  const transaction = await sequelize.transaction();
  try {
    // Decrement source
    const source = await InventoryStock.findOne({
      where: {
        tenant_id: tenantId,
        product_batch_id: productBatchId,
        warehouse_id: fromWarehouseId,
        location_id: fromLocationId || null,
      },
      transaction,
      lock: true,
    });

    if (!source || (source.quantity_on_hand - source.quantity_reserved) < quantity) {
      throw Object.assign(new Error('Insufficient available stock for transfer'), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    await source.update({ quantity_on_hand: source.quantity_on_hand - quantity }, { transaction });

    // Increment destination
    let [dest] = await InventoryStock.findOrCreate({
      where: {
        tenant_id: tenantId,
        product_batch_id: productBatchId,
        warehouse_id: toWarehouseId,
        location_id: toLocationId || null,
      },
      defaults: {
        product_id: productId,
        quantity_on_hand: 0,
        quantity_reserved: 0,
      },
      transaction,
    });
    await dest.update({ quantity_on_hand: dest.quantity_on_hand + quantity }, { transaction });

    // Create movement records
    await StockMovement.bulkCreate([
      {
        tenant_id: tenantId, product_id: productId, product_batch_id: productBatchId,
        warehouse_id: fromWarehouseId, location_id: fromLocationId,
        movement_type: 'transfer_out', quantity: -quantity,
        reference_type: 'transfer', notes, performed_by: userId,
      },
      {
        tenant_id: tenantId, product_id: productId, product_batch_id: productBatchId,
        warehouse_id: toWarehouseId, location_id: toLocationId,
        movement_type: 'transfer_in', quantity,
        reference_type: 'transfer', notes, performed_by: userId,
      },
    ], { transaction });

    await transaction.commit();
    return { source, dest };
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function getMovements(tenantId, filters = {}) {
  const where = { tenant_id: tenantId };
  if (filters.product_id) where.product_id = filters.product_id;
  if (filters.warehouse_id) where.warehouse_id = filters.warehouse_id;

  return StockMovement.findAll({
    where,
    include: [
      { model: Product, attributes: ['id', 'name', 'sku'] },
      { model: ProductBatch, attributes: ['id', 'batch_number'] },
      { model: Warehouse, attributes: ['id', 'name', 'code'] },
    ],
    order: [['created_at', 'DESC']],
    limit: 100,
  });
}

module.exports = { getStock, getLowStock, getExpiringBatches, adjustStock, transferStock, getMovements };
