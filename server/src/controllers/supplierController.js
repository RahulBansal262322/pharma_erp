const { Supplier, PurchaseOrder } = require('../models');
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
      ];
    }
    if (req.query.is_active !== undefined) where.is_active = req.query.is_active === 'true';

    const { count, rows } = await Supplier.findAndCountAll({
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
    const supplier = await Supplier.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!supplier) return error(res, 'Supplier not found', 404, 'NOT_FOUND');
    return success(res, supplier);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const supplier = await Supplier.create({ ...req.body, tenant_id: req.tenantId });
    return success(res, supplier, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const supplier = await Supplier.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!supplier) return error(res, 'Supplier not found', 404, 'NOT_FOUND');
    await supplier.update(req.body);
    return success(res, supplier);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const supplier = await Supplier.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!supplier) return error(res, 'Supplier not found', 404, 'NOT_FOUND');
    await supplier.update({ is_active: false });
    return success(res, { message: 'Supplier deactivated' });
  } catch (err) {
    next(err);
  }
}

async function getPurchaseOrders(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await PurchaseOrder.findAndCountAll({
      where: { supplier_id: req.params.id, tenant_id: req.tenantId },
      limit, offset,
      order: [['created_at', 'DESC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove, getPurchaseOrders };
