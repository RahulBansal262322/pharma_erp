const {
  Invoice, InvoiceItem, SalesOrder, SalesOrderItem, Customer,
  Product, sequelize,
} = require('../models');
const { generateInvoiceNumber } = require('../utils/generateInvoiceNumber');
const auditService = require('./auditService');

async function createInvoice({ tenantId, customerId, items, dueDate, notes, userId, salesOrderId }) {
  const transaction = await sequelize.transaction();
  try {
    const invoiceNumber = await generateInvoiceNumber(Invoice, tenantId, transaction);

    let subtotal = 0;
    let taxAmount = 0;
    let discountAmount = 0;

    const lineItems = [];
    for (const item of items) {
      const unitPrice = parseFloat(item.unit_price);
      const qty = item.quantity;
      const discPct = item.discount_percent || 0;
      const taxRate = item.tax_rate || 0;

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
        product_id: item.product_id || null,
        description: item.description,
        quantity: qty,
        unit_price: unitPrice,
        discount_percent: discPct,
        tax_rate: taxRate,
        line_total: parseFloat(lineTotal.toFixed(2)),
      });
    }

    const invoice = await Invoice.create({
      tenant_id: tenantId,
      invoice_number: invoiceNumber,
      sales_order_id: salesOrderId || null,
      customer_id: customerId,
      status: 'draft',
      issue_date: new Date(),
      due_date: dueDate,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      discount_amount: parseFloat(discountAmount.toFixed(2)),
      total_amount: parseFloat((subtotal + taxAmount).toFixed(2)),
      amount_paid: 0,
      notes,
      created_by: userId,
    }, { transaction });

    for (const li of lineItems) {
      li.invoice_id = invoice.id;
    }
    await InvoiceItem.bulkCreate(lineItems, { transaction });

    await auditService.log({
      tenantId, userId, action: 'CREATE', entityType: 'invoice', entityId: invoice.id,
      changes: { invoiceNumber, status: 'draft' }, transaction,
    });

    await transaction.commit();
    return invoice;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function createFromSalesOrder({ tenantId, salesOrderId, userId }) {
  const transaction = await sequelize.transaction();
  try {
    const order = await SalesOrder.findOne({
      where: { id: salesOrderId, tenant_id: tenantId },
      include: [{
        model: SalesOrderItem, as: 'items',
        include: [{ model: Product, attributes: ['id', 'name'] }],
      }],
      transaction,
    });

    if (!order) throw Object.assign(new Error('Sales order not found'), { statusCode: 404, code: 'NOT_FOUND' });
    if (order.status !== 'delivered') {
      throw Object.assign(new Error('Can only create invoice from delivered orders'), { statusCode: 422, code: 'BUSINESS_RULE_ERROR' });
    }

    const customer = await Customer.findByPk(order.customer_id, { transaction });
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (customer?.payment_terms_days || 30));

    const items = order.items.map((item) => ({
      product_id: item.product_id,
      description: item.Product?.name || 'Product',
      quantity: item.quantity,
      unit_price: item.unit_price,
      discount_percent: item.discount_percent,
      tax_rate: item.tax_rate,
    }));

    await transaction.commit();

    return createInvoice({
      tenantId,
      customerId: order.customer_id,
      items,
      dueDate,
      notes: `Invoice for Sales Order ${order.order_number}`,
      userId,
      salesOrderId: order.id,
    });
  } catch (err) {
    if (!transaction.finished) await transaction.rollback();
    throw err;
  }
}

module.exports = { createInvoice, createFromSalesOrder };
