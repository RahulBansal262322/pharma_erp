const { SalesOrder, SalesOrderItem, Customer, User, Warehouse, Product, ProductBatch } = require('../models');
const { Op } = require('sequelize');
const orderService = require('../services/orderService');
const { success, error } = require('../utils/responseHelper');
const { getPagination, getPaginationData } = require('../utils/paginationHelper');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { tenant_id: req.tenantId };

    if (req.query.status) where.status = req.query.status;
    if (req.query.customer_id) where.customer_id = req.query.customer_id;
    if (req.query.search) {
      where[Op.or] = [{ order_number: { [Op.iLike]: `%${req.query.search}%` } }];
    }

    const { count, rows } = await SalesOrder.findAndCountAll({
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
    const order = await SalesOrder.findOne({
      where: { id: req.params.id, tenant_id: req.tenantId },
      include: [
        { model: Customer, attributes: ['id', 'name', 'type', 'email', 'phone', 'address'] },
        { model: User, as: 'creator', attributes: ['id', 'first_name', 'last_name'] },
        { model: User, as: 'approver', attributes: ['id', 'first_name', 'last_name'] },
        { model: Warehouse, attributes: ['id', 'name', 'code'] },
        {
          model: SalesOrderItem, as: 'items',
          include: [
            { model: Product, attributes: ['id', 'name', 'sku', 'unit_of_measure'] },
            { model: ProductBatch, attributes: ['id', 'batch_number', 'expiry_date'] },
          ],
        },
      ],
    });
    if (!order) return error(res, 'Sales order not found', 404, 'NOT_FOUND');
    return success(res, order);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const order = await orderService.createSalesOrder({
      tenantId: req.tenantId,
      userId: req.user.id,
      ...req.body,
    });
    return success(res, order, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const order = await SalesOrder.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!order) return error(res, 'Sales order not found', 404, 'NOT_FOUND');
    if (order.status !== 'draft') return error(res, 'Can only edit draft orders', 422, 'BUSINESS_RULE_ERROR');
    await order.update(req.body);
    return success(res, order);
  } catch (err) {
    next(err);
  }
}

async function submit(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'pending_approval', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

async function approve(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'approved', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

async function process(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'processing', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

async function dispatch(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'dispatched', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

async function deliver(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'delivered', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

async function cancel(req, res, next) {
  try {
    const order = await orderService.updateSalesOrderStatus({
      tenantId: req.tenantId, orderId: req.params.id, newStatus: 'cancelled', userId: req.user.id,
    });
    return success(res, order);
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, submit, approve, process, dispatch, deliver, cancel };
