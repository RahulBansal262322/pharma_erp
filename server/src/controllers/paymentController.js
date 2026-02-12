const { Payment, Invoice, Customer, User } = require('../models');
const paymentService = require('../services/paymentService');
const { success, error } = require('../utils/responseHelper');
const { getPagination, getPaginationData } = require('../utils/paginationHelper');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { tenant_id: req.tenantId };

    if (req.query.customer_id) where.customer_id = req.query.customer_id;
    if (req.query.invoice_id) where.invoice_id = req.query.invoice_id;

    const { count, rows } = await Payment.findAndCountAll({
      where, limit, offset,
      include: [
        { model: Invoice, attributes: ['id', 'invoice_number', 'total_amount'] },
        { model: Customer, attributes: ['id', 'name'] },
        { model: User, as: 'recorder', attributes: ['id', 'first_name', 'last_name'] },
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
    const payment = await Payment.findOne({
      where: { id: req.params.id, tenant_id: req.tenantId },
      include: [
        { model: Invoice, attributes: ['id', 'invoice_number', 'total_amount', 'amount_paid', 'status'] },
        { model: Customer, attributes: ['id', 'name'] },
        { model: User, as: 'recorder', attributes: ['id', 'first_name', 'last_name'] },
      ],
    });
    if (!payment) return error(res, 'Payment not found', 404, 'NOT_FOUND');
    return success(res, payment);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const payment = await paymentService.recordPayment({
      tenantId: req.tenantId,
      userId: req.user.id,
      ...req.body,
    });
    return success(res, payment, 201);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create };
