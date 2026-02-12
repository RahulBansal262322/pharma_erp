const { Warehouse, WarehouseLocation } = require('../models');
const { success, error } = require('../utils/responseHelper');

async function list(req, res, next) {
  try {
    const warehouses = await Warehouse.findAll({
      where: { tenant_id: req.tenantId },
      order: [['name', 'ASC']],
    });
    return success(res, warehouses);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const warehouse = await Warehouse.create({ ...req.body, tenant_id: req.tenantId });
    return success(res, warehouse, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const warehouse = await Warehouse.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!warehouse) return error(res, 'Warehouse not found', 404, 'NOT_FOUND');
    await warehouse.update(req.body);
    return success(res, warehouse);
  } catch (err) {
    next(err);
  }
}

async function listLocations(req, res, next) {
  try {
    const locations = await WarehouseLocation.findAll({
      where: { warehouse_id: req.params.id, tenant_id: req.tenantId },
      order: [['label', 'ASC']],
    });
    return success(res, locations);
  } catch (err) {
    next(err);
  }
}

async function createLocation(req, res, next) {
  try {
    const warehouse = await Warehouse.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!warehouse) return error(res, 'Warehouse not found', 404, 'NOT_FOUND');

    const location = await WarehouseLocation.create({
      ...req.body,
      warehouse_id: req.params.id,
      tenant_id: req.tenantId,
    });
    return success(res, location, 201);
  } catch (err) {
    next(err);
  }
}

async function updateLocation(req, res, next) {
  try {
    const location = await WarehouseLocation.findOne({
      where: { id: req.params.locId, warehouse_id: req.params.id, tenant_id: req.tenantId },
    });
    if (!location) return error(res, 'Location not found', 404, 'NOT_FOUND');
    await location.update(req.body);
    return success(res, location);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, listLocations, createLocation, updateLocation };
