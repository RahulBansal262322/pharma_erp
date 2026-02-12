const { Product, ProductBatch, Category } = require('../models');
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
        { sku: { [Op.iLike]: `%${req.query.search}%` } },
        { generic_name: { [Op.iLike]: `%${req.query.search}%` } },
      ];
    }
    if (req.query.category_id) where.category_id = req.query.category_id;
    if (req.query.is_active !== undefined) where.is_active = req.query.is_active === 'true';

    const sortField = req.query.sort || 'created_at';
    const sortOrder = req.query.order || 'DESC';

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{ model: Category, attributes: ['id', 'name'] }],
      limit,
      offset,
      order: [[sortField, sortOrder]],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const product = await Product.findOne({
      where: { id: req.params.id, tenant_id: req.tenantId },
      include: [
        { model: Category, attributes: ['id', 'name'] },
        { model: ProductBatch, where: { is_active: true }, required: false, order: [['expiry_date', 'ASC']] },
      ],
    });
    if (!product) return error(res, 'Product not found', 404, 'NOT_FOUND');
    return success(res, product);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const product = await Product.create({ ...req.body, tenant_id: req.tenantId });
    return success(res, product, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!product) return error(res, 'Product not found', 404, 'NOT_FOUND');
    await product.update(req.body);
    return success(res, product);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!product) return error(res, 'Product not found', 404, 'NOT_FOUND');
    await product.update({ is_active: false });
    return success(res, { message: 'Product deactivated' });
  } catch (err) {
    next(err);
  }
}

async function listBatches(req, res, next) {
  try {
    const batches = await ProductBatch.findAll({
      where: { product_id: req.params.id, tenant_id: req.tenantId },
      order: [['expiry_date', 'ASC']],
    });
    return success(res, batches);
  } catch (err) {
    next(err);
  }
}

async function createBatch(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!product) return error(res, 'Product not found', 404, 'NOT_FOUND');

    const batch = await ProductBatch.create({
      ...req.body,
      product_id: req.params.id,
      tenant_id: req.tenantId,
    });
    return success(res, batch, 201);
  } catch (err) {
    next(err);
  }
}

async function updateBatch(req, res, next) {
  try {
    const batch = await ProductBatch.findOne({
      where: { id: req.params.batchId, product_id: req.params.id, tenant_id: req.tenantId },
    });
    if (!batch) return error(res, 'Batch not found', 404, 'NOT_FOUND');
    await batch.update(req.body);
    return success(res, batch);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove, listBatches, createBatch, updateBatch };
