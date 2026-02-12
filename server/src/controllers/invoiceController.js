const { Invoice, InvoiceItem, Customer, User, SalesOrder, Product, Payment } = require('../models');
const { Op } = require('sequelize');
const invoiceService = require('../services/invoiceService');
const { success, error } = require('../utils/responseHelper');
const { getPagination, getPaginationData } = require('../utils/paginationHelper');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { tenant_id: req.tenantId };

    if (req.query.status) where.status = req.query.status;
    if (req.query.customer_id) where.customer_id = req.query.customer_id;
    if (req.query.search) {
      where[Op.or] = [{ invoice_number: { [Op.iLike]: `%${req.query.search}%` } }];
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where, limit, offset,
      include: [
        { model: Customer, attributes: ['id', 'name', 'type'] },
        { model: User, as: 'creator', attributes: ['id', 'first_name', 'last_name'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const invoice = await Invoice.findOne({
      where: { id: req.params.id, tenant_id: req.tenantId },
      include: [
        { model: Customer, attributes: ['id', 'name', 'type', 'email', 'phone', 'address', 'tax_id'] },
        { model: User, as: 'creator', attributes: ['id', 'first_name', 'last_name'] },
        { model: SalesOrder, attributes: ['id', 'order_number'] },
        {
          model: InvoiceItem, as: 'items',
          include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
        },
        { model: Payment, attributes: ['id', 'payment_number', 'amount', 'payment_method', 'payment_date', 'reference_number'] },
      ],
    });
    if (!invoice) return error(res, 'Invoice not found', 404, 'NOT_FOUND');
    return success(res, invoice);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const invoice = await invoiceService.createInvoice({
      tenantId: req.tenantId,
      userId: req.user.id,
      ...req.body,
    });
    return success(res, invoice, 201);
  } catch (err) {
    next(err);
  }
}

async function createFromOrder(req, res, next) {
  try {
    const invoice = await invoiceService.createFromSalesOrder({
      tenantId: req.tenantId,
      salesOrderId: req.params.orderId,
      userId: req.user.id,
    });
    return success(res, invoice, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const invoice = await Invoice.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!invoice) return error(res, 'Invoice not found', 404, 'NOT_FOUND');
    if (invoice.status !== 'draft') return error(res, 'Can only edit draft invoices', 422, 'BUSINESS_RULE_ERROR');
    await invoice.update(req.body);
    return success(res, invoice);
  } catch (err) {
    next(err);
  }
}

async function send(req, res, next) {
  try {
    const invoice = await Invoice.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!invoice) return error(res, 'Invoice not found', 404, 'NOT_FOUND');
    if (invoice.status !== 'draft') return error(res, 'Can only send draft invoices', 422, 'BUSINESS_RULE_ERROR');

    await invoice.update({ status: 'sent' });

    // Update customer outstanding balance
    const customer = await Customer.findByPk(invoice.customer_id);
    if (customer) {
      await customer.update({
        outstanding_balance: parseFloat(customer.outstanding_balance) + parseFloat(invoice.total_amount),
      });
    }

    return success(res, invoice);
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const invoice = await Invoice.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!invoice) return error(res, 'Invoice not found', 404, 'NOT_FOUND');
    if (['paid', 'cancelled'].includes(invoice.status)) {
      return error(res, 'Cannot cancel this invoice', 422, 'BUSINESS_RULE_ERROR');
    }
    await invoice.update({ status: 'cancelled' });
    return success(res, invoice);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, createFromOrder, update, send, cancel };
