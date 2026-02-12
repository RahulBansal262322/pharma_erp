const {
  SalesOrder, SalesOrderItem, PurchaseOrder, PurchaseOrderItem,
  Product, ProductBatch, InventoryStock, StockMovement,
  Customer, Supplier, Warehouse, sequelize,
} = require('../models');
const { Op } = require('sequelize');
const { generateOrderNumber } = require('../utils/generateOrderNumber');
const auditService = require('./auditService');

// ===================== SALES ORDERS =====================

async function createSalesOrder({ tenantId, customerId, warehouseId, items, notes, expectedDeliveryDate, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const customer = await Customer.findOne({ where: { id: customerId, tenant_id: tenantId }, transaction });
    if (!customer) throw Object.assign(new Error('Customer not found'), { statusCode: 404, code: 'NOT_FOUND' });

    const orderNumber = await generateOrderNumber(SalesOrder, tenantId, 'SO', transaction);

    let subtotal = 0;
    let taxAmount = 0;
    let discountAmount = 0;

    const lineItems = [];
    for (const item of items) {
      const product = await Product.findOne({ where: { id: item.product_id, tenant_id: tenantId }, transaction });
      if (!product) throw Object.assign(new Error(`Product not found: ${item.product_id}`), { statusCode: 404, code: 'NOT_FOUND' });

      const unitPrice = item.unit_price || parseFloat(product.selling_price);
      const qty = item.quantity;
      const discPct = item.discount_percent || 0;
      const taxRate = item.tax_rate !== undefined ? item.tax_rate : parseFloat(product.tax_rate);

      const grossAmount = unitPrice * qty;
      const discAmt = grossAmount * (discPct / 100);
      const netAmount = grossAmount - discAmt;
      const tax = netAmount * (taxRate / 100);
      const lineTotal = netAmount + tax;

      subtotal += netAmount;
      taxAmount += tax;
      discountAmount += discAmt;

      lineItems.push({
        tenant_id: tenantId,
        product_id: item.product_id,
        product_batch_id: item.product_batch_id || null,
        quantity: qty,
        unit_price: unitPrice,
        discount_percent: discPct,
        tax_rate: taxRate,
        line_total: parseFloat(lineTotal.toFixed(2)),
      });
    }

    const order = await SalesOrder.create({
      tenant_id: tenantId,
      order_number: orderNumber,
      customer_id: customerId,
      warehouse_id: warehouseId,
      status: 'draft',
      order_date: new Date(),
      expected_delivery_date: expectedDeliveryDate,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      discount_amount: parseFloat(discountAmount.toFixed(2)),
      total_amount: parseFloat((subtotal + taxAmount).toFixed(2)),
      notes,
      created_by: userId,
    }, { transaction });

    for (const li of lineItems) {
      li.sales_order_id = order.id;
    }
    await SalesOrderItem.bulkCreate(lineItems, { transaction });

    await auditService.log({
      tenantId, userId, action: 'CREATE', entityType: 'sales_order', entityId: order.id,
      changes: { orderNumber, status: 'draft' }, transaction,
    });

    await transaction.commit();
    return order;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function updateSalesOrderStatus({ tenantId, orderId, newStatus, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const order = await SalesOrder.findOne({
      where: { id: orderId, tenant_id: tenantId },
      include: [{ model: SalesOrderItem, as: 'items' }],
      transaction,
      lock: true,
    });
    if (!order) throw Object.assign(new Error('Sales order not found'), { statusCode: 404, code: 'NOT_FOUND' });

    const validTransitions = {
      draft: ['pending_approval', 'cancelled'],
      pending_approval: ['approved', 'cancelled'],
      approved: ['processing', 'cancelled'],
      processing: ['dispatched', 'cancelled'],
      dispatched: ['delivered'],
      delivered: [],
      cancelled: [],
    };

    if (!validTransitions[order.status]?.includes(newStatus)) {
      throw Object.assign(
        new Error(`Cannot transition from ${order.status} to ${newStatus}`),
        { statusCode: 422, code: 'BUSINESS_RULE_ERROR' }
      );
    }

    const oldStatus = order.status;

    // Handle inventory on approval — reserve stock
    if (newStatus === 'approved') {
      for (const item of order.items) {
        if (item.product_batch_id && order.warehouse_id) {
          const stock = await InventoryStock.findOne({
            where: {
              tenant_id: tenantId,
              product_batch_id: item.product_batch_id,
              warehouse_id: order.warehouse_id,
            },
            transaction,
            lock: true,
          });
          if (!stock || (stock.quantity_on_hand - stock.quantity_reserved) < item.quantity) {
            const product = await Product.findByPk(item.product_id, { transaction });
            throw Object.assign(
              new Error(`Insufficient stock for product: ${product?.name || item.product_id}`),
              { statusCode: 422, code: 'BUSINESS_RULE_ERROR' }
            );
          }
          await stock.update({ quantity_reserved: stock.quantity_reserved + item.quantity }, { transaction });
        }
      }
      order.approved_by = userId;
      order.approved_at = new Date();
    }

    // Handle inventory on dispatch — decrement stock
    if (newStatus === 'dispatched') {
      for (const item of order.items) {
        if (item.product_batch_id && order.warehouse_id) {
          const stock = await InventoryStock.findOne({
            where: {
              tenant_id: tenantId,
              product_batch_id: item.product_batch_id,
              warehouse_id: order.warehouse_id,
            },
            transaction,
            lock: true,
          });
          if (stock) {
            await stock.update({
              quantity_on_hand: stock.quantity_on_hand - item.quantity,
              quantity_reserved: stock.quantity_reserved - item.quantity,
            }, { transaction });

            await StockMovement.create({
              tenant_id: tenantId,
              product_id: item.product_id,
              product_batch_id: item.product_batch_id,
              warehouse_id: order.warehouse_id,
              movement_type: 'sales_dispatch',
              quantity: -item.quantity,
              reference_type: 'sales_order',
              reference_id: order.id,
              performed_by: userId,
            }, { transaction });
          }
        }
      }
    }

    // Handle inventory on cancel — release reserved stock
    if (newStatus === 'cancelled' && ['approved', 'processing'].includes(oldStatus)) {
      for (const item of order.items) {
        if (item.product_batch_id && order.warehouse_id) {
          const stock = await InventoryStock.findOne({
            where: {
              tenant_id: tenantId,
              product_batch_id: item.product_batch_id,
              warehouse_id: order.warehouse_id,
            },
            transaction,
            lock: true,
          });
          if (stock) {
            await stock.update({
              quantity_reserved: Math.max(0, stock.quantity_reserved - item.quantity),
            }, { transaction });
          }
        }
      }
    }

    order.status = newStatus;
    await order.save({ transaction });

    await auditService.log({
      tenantId, userId, action: 'STATUS_CHANGE', entityType: 'sales_order', entityId: order.id,
      changes: { from: oldStatus, to: newStatus }, transaction,
    });

    await transaction.commit();
    return order;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

// ===================== PURCHASE ORDERS =====================

async function createPurchaseOrder({ tenantId, supplierId, receivingWarehouseId, items, notes, expectedDeliveryDate, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const supplier = await Supplier.findOne({ where: { id: supplierId, tenant_id: tenantId }, transaction });
    if (!supplier) throw Object.assign(new Error('Supplier not found'), { statusCode: 404, code: 'NOT_FOUND' });

    const orderNumber = await generateOrderNumber(PurchaseOrder, tenantId, 'PO', transaction);

    let subtotal = 0;
    let taxAmount = 0;
    const lineItems = [];

    for (const item of items) {
      const product = await Product.findOne({ where: { id: item.product_id, tenant_id: tenantId }, transaction });
      if (!product) throw Object.assign(new Error(`Product not found: ${item.product_id}`), { statusCode: 404, code: 'NOT_FOUND' });

      const unitPrice = item.unit_price || parseFloat(product.purchase_price);
      const qty = item.quantity_ordered;
      const taxRate = item.tax_rate !== undefined ? item.tax_rate : parseFloat(product.tax_rate);
      const lineTotal = unitPrice * qty * (1 + taxRate / 100);

      subtotal += unitPrice * qty;
      taxAmount += unitPrice * qty * (taxRate / 100);

      lineItems.push({
        tenant_id: tenantId,
        product_id: item.product_id,
        quantity_ordered: qty,
        quantity_received: 0,
        unit_price: unitPrice,
        tax_rate: taxRate,
        line_total: parseFloat(lineTotal.toFixed(2)),
      });
    }

    const order = await PurchaseOrder.create({
      tenant_id: tenantId,
      order_number: orderNumber,
      supplier_id: supplierId,
      receiving_warehouse_id: receivingWarehouseId,
      status: 'draft',
      order_date: new Date(),
      expected_delivery_date: expectedDeliveryDate,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      total_amount: parseFloat((subtotal + taxAmount).toFixed(2)),
      notes,
      created_by: userId,
    }, { transaction });

    for (const li of lineItems) {
      li.purchase_order_id = order.id;
    }
    await PurchaseOrderItem.bulkCreate(lineItems, { transaction });

    await auditService.log({
      tenantId, userId, action: 'CREATE', entityType: 'purchase_order', entityId: order.id,
      changes: { orderNumber, status: 'draft' }, transaction,
    });

    await transaction.commit();
    return order;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function updatePurchaseOrderStatus({ tenantId, orderId, newStatus, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const order = await PurchaseOrder.findOne({
      where: { id: orderId, tenant_id: tenantId },
      transaction,
      lock: true,
    });
    if (!order) throw Object.assign(new Error('Purchase order not found'), { statusCode: 404, code: 'NOT_FOUND' });

    const validTransitions = {
      draft: ['pending_approval', 'cancelled'],
      pending_approval: ['approved', 'cancelled'],
      approved: ['ordered', 'cancelled'],
      ordered: ['partially_received', 'received', 'cancelled'],
      partially_received: ['received', 'cancelled'],
      received: [],
      cancelled: [],
    };

    if (!validTransitions[order.status]?.includes(newStatus)) {
      throw Object.assign(
        new Error(`Cannot transition from ${order.status} to ${newStatus}`),
        { statusCode: 422, code: 'BUSINESS_RULE_ERROR' }
      );
    }

    const oldStatus = order.status;
    if (newStatus === 'approved') {
      order.approved_by = userId;
      order.approved_at = new Date();
    }

    order.status = newStatus;
    await order.save({ transaction });

    await auditService.log({
      tenantId, userId, action: 'STATUS_CHANGE', entityType: 'purchase_order', entityId: order.id,
      changes: { from: oldStatus, to: newStatus }, transaction,
    });

    await transaction.commit();
    return order;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function receiveGoods({ tenantId, orderId, receivedItems, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const order = await PurchaseOrder.findOne({
      where: { id: orderId, tenant_id: tenantId },
      include: [{ model: PurchaseOrderItem, as: 'items' }],
      transaction,
      lock: true,
    });
    if (!order) throw Object.assign(new Error('Purchase order not found'), { statusCode: 404, code: 'NOT_FOUND' });
    if (!['ordered', 'partially_received'].includes(order.status)) {
      throw Object.assign(new Error('Order is not in a receivable state'), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    for (const recv of receivedItems) {
      const poItem = order.items.find((i) => i.id === recv.purchase_order_item_id);
      if (!poItem) throw Object.assign(new Error(`PO item not found: ${recv.purchase_order_item_id}`), { statusCode: 404, code: 'NOT_FOUND' });

      const remaining = poItem.quantity_ordered - poItem.quantity_received;
      if (recv.quantity_received > remaining) {
        throw Object.assign(new Error(`Cannot receive more than ordered for item ${poItem.id}`), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
      }

      // Update PO item received qty
      await poItem.update({ quantity_received: poItem.quantity_received + recv.quantity_received }, { transaction });

      // Find or create product batch
      let [batch] = await ProductBatch.findOrCreate({
        where: {
          tenant_id: tenantId,
          product_id: poItem.product_id,
          batch_number: recv.batch_number,
        },
        defaults: {
          expiry_date: recv.expiry_date,
          quantity_received: 0,
          quantity_available: 0,
          purchase_price_at_receipt: poItem.unit_price,
        },
        transaction,
      });

      await batch.update({
        quantity_received: batch.quantity_received + recv.quantity_received,
        quantity_available: batch.quantity_available + recv.quantity_received,
      }, { transaction });

      // Update inventory stock
      const warehouseId = recv.warehouse_id || order.receiving_warehouse_id;
      let [stock] = await InventoryStock.findOrCreate({
        where: {
          tenant_id: tenantId,
          product_batch_id: batch.id,
          warehouse_id: warehouseId,
          location_id: recv.location_id || null,
        },
        defaults: {
          product_id: poItem.product_id,
          quantity_on_hand: 0,
          quantity_reserved: 0,
        },
        transaction,
      });

      await stock.update({ quantity_on_hand: stock.quantity_on_hand + recv.quantity_received }, { transaction });

      // Create stock movement
      await StockMovement.create({
        tenant_id: tenantId,
        product_id: poItem.product_id,
        product_batch_id: batch.id,
        warehouse_id: warehouseId,
        location_id: recv.location_id,
        movement_type: 'purchase_receipt',
        quantity: recv.quantity_received,
        reference_type: 'purchase_order',
        reference_id: order.id,
        performed_by: userId,
      }, { transaction });
    }

    // Check if all items fully received
    const updatedItems = await PurchaseOrderItem.findAll({
      where: { purchase_order_id: order.id, tenant_id: tenantId },
      transaction,
    });
    const allReceived = updatedItems.every((i) => i.quantity_received >= i.quantity_ordered);
    await order.update({ status: allReceived ? 'received' : 'partially_received' }, { transaction });

    await auditService.log({
      tenantId, userId, action: 'RECEIVE_GOODS', entityType: 'purchase_order', entityId: order.id,
      changes: { receivedItems: receivedItems.length, fullyReceived: allReceived }, transaction,
    });

    await transaction.commit();
    return order;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

module.exports = {
  createSalesOrder, updateSalesOrderStatus,
  createPurchaseOrder, updatePurchaseOrderStatus, receiveGoods,
};
