const { Customer, SalesOrder, Invoice } = require('../models');
const { Op } = require('sequelize');
const { success, error } = require('../utils/responseHelper');
const { getPagination, getPaginationData } = require('../utils/paginationHelper');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { tenant_id: req.tenantId };

    if (req.query.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${req.query.search}%` } },
        { contact_person: { [Op.iLike]: `%${req.query.search}%` } },
        { email: { [Op.iLike]: `%${req.query.search}%` } },
      ];
    }
    if (req.query.type) where.type = req.query.type;
    if (req.query.is_active !== undefined) where.is_active = req.query.is_active === 'true';

    const { count, rows } = await Customer.findAndCountAll({
      where, limit, offset,
      order: [['name', 'ASC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!customer) return error(res, 'Customer not found', 404, 'NOT_FOUND');
    return success(res, customer);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const customer = await Customer.create({ ...req.body, tenant_id: req.tenantId });
    return success(res, customer, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!customer) return error(res, 'Customer not found', 404, 'NOT_FOUND');
    await customer.update(req.body);
    return success(res, customer);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!customer) return error(res, 'Customer not found', 404, 'NOT_FOUND');
    await customer.update({ is_active: false });
    return success(res, { message: 'Customer deactivated' });
  } catch (err) {
    next(err);
  }
}

async function getOrders(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await SalesOrder.findAndCountAll({
      where: { customer_id: req.params.id, tenant_id: req.tenantId },
      limit, offset,
      order: [['created_at', 'DESC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

async function getInvoices(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await Invoice.findAndCountAll({
      where: { customer_id: req.params.id, tenant_id: req.tenantId },
      limit, offset,
      order: [['created_at', 'DESC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove, getOrders, getInvoices };
