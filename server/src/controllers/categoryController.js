const { Category } = require('../models');
const { success, error } = require('../utils/responseHelper');

async function list(req, res, next) {
  try {
    const categories = await Category.findAll({
      where: { tenant_id: req.tenantId },
      include: [{ model: Category, as: 'children', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
    });
    return success(res, categories);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const category = await Category.create({ ...req.body, tenant_id: req.tenantId });
    return success(res, category, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const category = await Category.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!category) return error(res, 'Category not found', 404, 'NOT_FOUND');
    await category.update(req.body);
    return success(res, category);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const category = await Category.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!category) return error(res, 'Category not found', 404, 'NOT_FOUND');
    await category.destroy();
    return success(res, { message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
